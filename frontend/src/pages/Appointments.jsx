import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, Loader2, ShieldCheck } from 'lucide-react';
import { useSEO } from '../hooks/useSEO.js';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { useToast } from '../context/ToastContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { bookingAPI, roomAPI } from '../services/endpoints.js';
import { BOOKING_TYPES, bookingTypeLabel, buildMailtoLink, buildWhatsAppLink, formatDate, formatNightlyRate, todayISO } from '../utils/format.js';
import PageHero from '../components/PageHero.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import ChannelBooking from '../components/ChannelBooking.jsx';
import { DEFAULT_SETTINGS, ROOM_RATES, SITE_INFO } from '../assets/placeholderImages.js';

const STEPS = ['Booking type', 'Your details', 'Review', 'Confirmation'];

export default function Appointments() {
  useSEO('Appointments & Booking', 'Request an accommodation reservation, guesthouse visit, private event or appointment at Aloys Garden House.');
  const [searchParams] = useSearchParams();
  const { notify } = useToast();
  const { settings } = useSettings();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const queryType = searchParams.get('type');
  const queryRoom = searchParams.get('room');
  const queryOffer = searchParams.get('roomOffer');
  const queryService = searchParams.get('service');
  const initialType = BOOKING_TYPES.some((t) => t.value === queryType) ? queryType : '';

  const [bookingType, setBookingType] = useState(initialType);
  const minDate = todayISO();

  const { data: roomsData } = useAsyncData(() => roomAPI.listPublic(), []);
  const availableRooms = (roomsData?.rooms || []).filter((r) => r.active && r.availabilityStatus === 'available');

  const roomOptions = (() => {
    const options = [];
    const matchedIds = new Set();
    for (const offer of ROOM_RATES) {
      const key = offer.name.replace(' Room', '').toLowerCase();
      const match = availableRooms.find(
        (room) => room.name?.toLowerCase().includes(key) || Number(room.price) === offer.price
      );
      if (match) matchedIds.add(match._id);
      const value = match ? match._id : `offer:${offer.id}`;
      options.push({
        value,
        offerId: offer.id,
        name: offer.name,
        price: offer.price,
        capacity: offer.capacity,
        label: `${offer.name} · Up to ${offer.capacity} guests · ${formatNightlyRate(offer.price)}`,
      });
    }
    for (const room of availableRooms) {
      if (matchedIds.has(room._id)) continue;
      options.push({
        value: room._id,
        name: room.name,
        price: room.price,
        capacity: room.capacity,
        label: `${room.name} · Up to ${room.capacity} guests · ${formatNightlyRate(room.price)}`,
      });
    }
    return options;
  })();

  const initialRoom = queryRoom || (queryOffer ? roomOptions.find((o) => o.offerId === queryOffer)?.value || '' : '');

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      customerName: '',
      email: '',
      phone: '',
      appointmentDate: '',
      appointmentTime: '',
      guests: 2,
      specialRequests: queryService ? `Interested in: ${queryService}` : '',
      room: initialRoom,
      checkInDate: '',
      checkOutDate: '',
    },
  });

  const values = watch();
  const isAccommodation = bookingType === 'accommodation';
  const selectedOption = roomOptions.find((o) => o.value === values.room);
  const nights = isAccommodation && values.checkInDate && values.checkOutDate
    ? Math.round((new Date(`${values.checkOutDate}T00:00:00`) - new Date(`${values.checkInDate}T00:00:00`)) / 86400000)
    : 0;
  const estimatedTotal = nights > 0 && selectedOption?.price ? nights * selectedOption.price : null;

  const channelMessage = useMemo(() => {
    const lines = [
      `Hello ${settings.businessName}, I would like to request a booking.`,
      bookingType ? `Booking type: ${bookingTypeLabel(bookingType)}` : '',
      values.customerName ? `Name: ${values.customerName}` : '',
      isAccommodation && values.checkInDate ? `Check-in: ${values.checkInDate}` : '',
      isAccommodation && values.checkOutDate ? `Check-out: ${values.checkOutDate}` : '',
      !isAccommodation && values.appointmentDate ? `Preferred date: ${values.appointmentDate}` : '',
      values.appointmentTime ? `Preferred time: ${values.appointmentTime}` : '',
      values.guests ? `Guests: ${values.guests}` : '',
      selectedOption ? `Room: ${selectedOption.name} (${formatNightlyRate(selectedOption.price)})` : '',
      estimatedTotal !== null ? `Estimated total for ${nights} night(s): $${estimatedTotal}` : '',
      values.specialRequests ? `Requests: ${values.specialRequests}` : '',
      'Please let me know availability and the next steps.',
    ].filter(Boolean);
    return lines.join('\n');
  }, [settings.businessName, bookingType, values, isAccommodation, selectedOption, estimatedTotal, nights]);

  const goToDetails = () => {
    if (!bookingType) {
      notify('Please select a booking type first.', 'error');
      return;
    }
    setStep(2);
    window.scrollTo({ top: 260, behavior: 'smooth' });
  };

  const goToReview = async () => {
    const fields = [
      'customerName',
      'email',
      'phone',
      'guests',
      'specialRequests',
      ...(isAccommodation ? ['room', 'checkInDate', 'checkOutDate'] : ['appointmentDate', 'appointmentTime']),
    ];
    const valid = await trigger(fields);
    if (!valid) {
      notify('Please correct the highlighted fields.', 'error');
      return;
    }
    if (isAccommodation && values.checkOutDate <= values.checkInDate) {
      notify('Check-out date must be after check-in date.', 'error');
      return;
    }
    if (isAccommodation && selectedOption && Number(values.guests) > selectedOption.capacity) {
      notify(`The selected room accommodates up to ${selectedOption.capacity} guest(s).`, 'error');
      return;
    }
    setStep(3);
    window.scrollTo({ top: 260, behavior: 'smooth' });
  };

  const onSubmit = async (formValues) => {
    setSubmitError('');
    setSubmitting(true);
    try {
      const payload = {
        ...formValues,
        room: isAccommodation && selectedOption ? (selectedOption.value.startsWith('offer:') ? '' : selectedOption.value) : '',
        roomLabel: isAccommodation && selectedOption ? selectedOption.name : '',
        guests: Number(formValues.guests),
        bookingType,
        appointmentDate: isAccommodation ? formValues.checkInDate : formValues.appointmentDate,
      };
      const result = await bookingAPI.create(payload);
      setConfirmation(result.booking);
      setStep(4);
      notify('Booking request submitted successfully.', 'success');
      if (result.emailSent) notify('An acknowledgement email has been sent.', 'info');
      window.scrollTo({ top: 260, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(error.message);
      notify(error.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHero
        title="Appointments & Reservations"
        subtitle="Plan your visit"
        description={`One Bedroom $10/night · Two Bedroom $20/night · ${settings.address || SITE_INFO.address}. Every request is reviewed by management before confirmation.`}
        image={settings.homepage?.heroImage || DEFAULT_SETTINGS.defaultImages.hero}
        breadcrumb="Booking"
      />

      <section className="section-pad bg-ivory">
        <div className="container-x max-w-4xl">
          <div className="mb-10 flex items-center justify-between gap-2">
            {STEPS.map((label, idx) => {
              const number = idx + 1;
              const active = step === number;
              const done = step > number;
              return (
                <div key={label} className="flex flex-1 items-center gap-2">
                  <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                        done ? 'bg-gold text-navy-dark' : active ? 'bg-navy text-white' : 'border border-navy/20 bg-white text-navy/50'
                      }`}
                    >
                      {done ? <Check size={16} /> : number}
                    </span>
                    <span className={`hidden text-xs font-medium sm:block ${active || done ? 'text-navy' : 'text-charcoal/45'}`}>
                      {label}
                    </span>
                  </div>
                  {number < STEPS.length && <span className={`mx-1 h-px flex-1 ${done ? 'bg-gold' : 'bg-navy/15'}`} />}
                </div>
              );
            })}
          </div>

          <div className="card overflow-hidden p-6 sm:p-10">
            {step === 1 && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <span className="eyebrow">Step 1 of 4</span>
                <h2 className="mt-2 text-3xl font-semibold text-navy">What would you like to book?</h2>
                <p className="mt-2 text-sm text-charcoal/65">Select the option that best describes your visit.</p>
                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  {BOOKING_TYPES.map((type) => {
                    const selected = bookingType === type.value;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => setBookingType(type.value)}
                        aria-pressed={selected}
                        className={`rounded-2xl border p-5 text-left transition-all ${
                          selected
                            ? 'border-navy bg-navy/5 ring-2 ring-navy/15'
                            : 'border-navy/15 bg-white hover:border-gold hover:shadow-card'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-lg font-semibold text-navy">{type.label}</h3>
                          <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${selected ? 'border-navy bg-navy text-white' : 'border-navy/25'}`}>
                            {selected && <Check size={12} />}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{type.description}</p>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-8 flex justify-end">
                  <button type="button" onClick={goToDetails} className="btn-primary">
                    Continue <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <span className="eyebrow">Step 2 of 4 · {bookingTypeLabel(bookingType)}</span>
                <h2 className="mt-2 text-3xl font-semibold text-navy">Your booking details</h2>
                <p className="mt-2 text-sm text-charcoal/65">All fields marked * are required.</p>

                <form id="booking-form" onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="input-label" htmlFor="customerName">Full name *</label>
                      <input
                        id="customerName"
                        className="input-field"
                        placeholder="Your full name"
                        {...register('customerName', {
                          required: 'Full name is required.',
                          minLength: { value: 2, message: 'Name must be at least 2 characters.' },
                          maxLength: { value: 100, message: 'Name is too long.' },
                        })}
                      />
                      {errors.customerName && <p className="input-error">{errors.customerName.message}</p>}
                    </div>
                    <div>
                      <label className="input-label" htmlFor="email">Email address *</label>
                      <input
                        id="email"
                        type="email"
                        className="input-field"
                        placeholder="you@example.com"
                        {...register('email', {
                          required: 'Email address is required.',
                          pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: 'Enter a valid email address.' },
                        })}
                      />
                      {errors.email && <p className="input-error">{errors.email.message}</p>}
                    </div>
                    <div>
                      <label className="input-label" htmlFor="phone">Phone number *</label>
                      <input
                        id="phone"
                        type="tel"
                        className="input-field"
                        placeholder="Include country code"
                        {...register('phone', {
                          required: 'Phone number is required.',
                          minLength: { value: 7, message: 'Enter a valid phone number.' },
                          maxLength: { value: 30, message: 'Phone number is too long.' },
                        })}
                      />
                      {errors.phone && <p className="input-error">{errors.phone.message}</p>}
                    </div>
                    <div>
                      <label className="input-label" htmlFor="guests">Number of guests *</label>
                      <input
                        id="guests"
                        type="number"
                        min="1"
                        max="50"
                        className="input-field"
                        {...register('guests', {
                          required: 'Number of guests is required.',
                          valueAsNumber: true,
                          min: { value: 1, message: 'At least 1 guest is required.' },
                          max: { value: 50, message: 'Maximum 50 guests per request.' },
                        })}
                      />
                      {errors.guests && <p className="input-error">{errors.guests.message}</p>}
                    </div>
                  </div>

                  {isAccommodation ? (
                    <>
                      <div>
                        <label className="input-label" htmlFor="room">Select room *</label>
                        <select
                          id="room"
                          className="input-field"
                          {...register('room', { required: 'Please select a room.' })}
                        >
                          <option value="">Choose a room</option>
                          {roomOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        {errors.room && <p className="input-error">{errors.room.message}</p>}
                        {selectedOption && Number(values.guests) > selectedOption.capacity && (
                          <p className="input-error">This room accommodates up to {selectedOption.capacity} guest(s).</p>
                        )}
                      </div>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label className="input-label" htmlFor="checkInDate">Check-in date *</label>
                          <input
                            id="checkInDate"
                            type="date"
                            min={minDate}
                            className="input-field"
                            {...register('checkInDate', {
                              required: 'Check-in date is required.',
                              validate: (v) => (v >= minDate ? true : 'Check-in date cannot be in the past.'),
                            })}
                          />
                          {errors.checkInDate && <p className="input-error">{errors.checkInDate.message}</p>}
                        </div>
                        <div>
                          <label className="input-label" htmlFor="checkOutDate">Check-out date *</label>
                          <input
                            id="checkOutDate"
                            type="date"
                            min={values.checkInDate || minDate}
                            className="input-field"
                            {...register('checkOutDate', {
                              required: 'Check-out date is required.',
                              validate: (v) =>
                                !values.checkInDate || v > values.checkInDate
                                  ? true
                                  : 'Check-out must be after check-in.',
                            })}
                          />
                          {errors.checkOutDate && <p className="input-error">{errors.checkOutDate.message}</p>}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="input-label" htmlFor="appointmentDate">Preferred date *</label>
                        <input
                          id="appointmentDate"
                          type="date"
                          min={minDate}
                          className="input-field"
                          {...register('appointmentDate', {
                            required: 'Preferred date is required.',
                            validate: (v) => (v >= minDate ? true : 'Please choose today or a future date.'),
                          })}
                        />
                        {errors.appointmentDate && <p className="input-error">{errors.appointmentDate.message}</p>}
                      </div>
                      <div>
                        <label className="input-label" htmlFor="appointmentTime">Preferred time</label>
                        <input id="appointmentTime" type="time" className="input-field" {...register('appointmentTime')} />
                        {errors.appointmentTime && <p className="input-error">{errors.appointmentTime.message}</p>}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="input-label" htmlFor="specialRequests">Additional requests</label>
                    <textarea
                      id="specialRequests"
                      rows="4"
                      className="input-field resize-y"
                      placeholder="Any special occasion, accessibility needs or questions?"
                      {...register('specialRequests', { maxLength: { value: 2000, message: 'Maximum 2000 characters.' } })}
                    />
                    {errors.specialRequests && <p className="input-error">{errors.specialRequests.message}</p>}
                  </div>
                </form>

                <div className="mt-8 flex flex-wrap justify-between gap-3">
                  <button type="button" onClick={() => setStep(1)} className="btn-outline">
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button type="button" onClick={goToReview} className="btn-primary">
                    Review Booking <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <span className="eyebrow">Step 3 of 4</span>
                <h2 className="mt-2 text-3xl font-semibold text-navy">Review your request</h2>
                <p className="mt-2 text-sm text-charcoal/65">Please check all information before submitting.</p>
                <dl className="mt-7 grid gap-x-8 gap-y-4 rounded-2xl border border-navy/10 bg-ivory/60 p-6 sm:grid-cols-2">
                  {[
                    ['Booking type', bookingTypeLabel(bookingType)],
                    ['Full name', values.customerName],
                    ['Email', values.email],
                    ['Phone', values.phone],
                    ['Guests', values.guests],
                    ...(isAccommodation
                      ? [
                          ['Room', selectedOption ? `${selectedOption.name} (${formatNightlyRate(selectedOption.price)})` : values.room],
                          ['Check-in', formatDate(values.checkInDate)],
                          ['Check-out', formatDate(values.checkOutDate)],
                          ...(estimatedTotal !== null ? [['Estimated total', `$${estimatedTotal} for ${nights} night(s)`]] : []),
                        ]
                      : [
                          ['Preferred date', formatDate(values.appointmentDate)],
                          ['Preferred time', values.appointmentTime || 'Flexible'],
                        ]),
                    ['Additional requests', values.specialRequests || 'None'],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-navy/60">{label}</dt>
                      <dd className="mt-1 break-words text-sm text-charcoal">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 flex items-start gap-3 rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm text-navy">
                  <ShieldCheck size={20} className="mt-0.5 shrink-0" />
                  <p>
                    Submitting this request will record it with status <strong>Pending</strong>. It is not a confirmed reservation until management reviews and approves it.
                  </p>
                </div>
                {submitError && (
                  <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                    {submitError}
                  </p>
                )}
                <div className="mt-8 flex flex-wrap justify-between gap-3">
                  <button type="button" onClick={() => setStep(2)} className="btn-outline">
                    <ArrowLeft size={16} /> Edit Details
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit(onSubmit)}
                    disabled={submitting}
                    className="btn-primary"
                  >
                    {submitting ? (
                      <><Loader2 size={16} className="animate-spin" /> Submitting…</>
                    ) : (
                      <>Submit Booking Request <ArrowRight size={16} /></>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && confirmation && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="py-4 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 size={34} />
                </span>
                <h2 className="mt-6 text-3xl font-semibold text-navy">Request Received</h2>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-charcoal/70">
                  Thank you, {confirmation.customerName}. Your booking request has been saved and is awaiting review by management. Please keep your reference for future correspondence.
                </p>
                <div className="mx-auto mt-7 max-w-md rounded-2xl border border-navy/10 bg-ivory/70 p-6 text-left">
                  <div className="flex items-center justify-between gap-4 border-b border-navy/10 pb-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-navy/60">Booking reference</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-navy">{confirmation.reference}</p>
                    </div>
                    <StatusBadge status={confirmation.status} />
                  </div>
                  <p className="mt-4 text-sm text-charcoal/75">
                    <strong>Type:</strong> {bookingTypeLabel(confirmation.bookingType)}<br />
                    <strong>Date:</strong> {formatDate(confirmation.appointmentDate)}
                    {confirmation.appointmentTime ? ` at ${confirmation.appointmentTime}` : ''}<br />
                    <strong>Guests:</strong> {confirmation.guests}
                    {confirmation.roomLabel ? <><br /><strong>Room:</strong> {confirmation.roomLabel}</> : ''}
                  </p>
                </div>
                <p className="mt-5 flex items-center justify-center gap-2 text-xs text-charcoal/60">
                  <Clock size={15} className="text-gold" />
                  Management will contact you once your request has been reviewed.
                </p>
                {(settings.email || settings.whatsappNumber) && (
                  <p className="mt-3 text-xs text-charcoal/70">
                    Questions about your request?{' '}
                    {settings.email && (
                      <a
                        href={buildMailtoLink(settings.email, `Booking enquiry – ${confirmation.reference}`)}
                        className="font-semibold text-navy underline decoration-gold/60 underline-offset-2 hover:text-gold"
                      >
                        {settings.email}
                      </a>
                    )}
                    {settings.email && settings.whatsappNumber && ' · '}
                    {settings.whatsappNumber && (
                      <a
                        href={buildWhatsAppLink(settings.whatsappNumber, `Hello, I have a question about booking ${confirmation.reference}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-navy underline decoration-gold/60 underline-offset-2 hover:text-gold"
                      >
                        WhatsApp {settings.whatsappNumber}
                      </a>
                    )}
                  </p>
                )}
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setBookingType('');
                      setConfirmation(null);
                      window.scrollTo({ top: 260, behavior: 'smooth' });
                    }}
                    className="btn-outline"
                  >
                    Make Another Request
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          <TrackBooking />
        </div>
      </section>

      <ChannelBooking bookingSummary={step < 4 ? channelMessage : ''} />
    </>
  );
}

function TrackBooking() {
  const [reference, setReference] = useState('');
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const data = await bookingAPI.track({ reference, email });
      setResult(data.booking);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card mt-8 p-6 sm:p-8">
      <h3 className="text-xl font-semibold text-navy">Check your booking status</h3>
      <p className="mt-1 text-sm text-charcoal/65">Enter your booking reference and the email used when submitting.</p>
      <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input
          className="input-field"
          placeholder="Booking reference (e.g. AGH-…)"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          required
          aria-label="Booking reference"
        />
        <input
          type="email"
          className="input-field"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          aria-label="Email address"
        />
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Checking…' : 'Check Status'}
        </button>
      </form>
      {error && <p className="input-error mt-3">{error}</p>}
      {result && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-navy/10 bg-ivory/70 p-4 text-sm">
          <span>
            <strong>{result.reference}</strong> · {bookingTypeLabel(result.bookingType)} · {formatDate(result.appointmentDate)}
          </span>
          <StatusBadge status={result.status} />
        </div>
      )}
    </div>
  );
}
