import { useForm } from 'react-hook-form';
import { Clock, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { useSEO } from '../hooks/useSEO.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { contactAPI } from '../services/endpoints.js';
import PageHero from '../components/PageHero.jsx';
import ChannelBooking from '../components/ChannelBooking.jsx';
import { DEFAULT_SETTINGS } from '../assets/placeholderImages.js';

export default function Contact() {
  useSEO('Contact', 'Contact the management team of Aloys Garden House – Maison de Passage.');
  const { settings } = useSettings();
  const { notify } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ mode: 'onBlur' });

  const onSubmit = async (values) => {
    try {
      await contactAPI.send(values);
      notify('Thank you. Your message has been sent to management.', 'success');
      reset();
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  return (
    <>
      <PageHero
        title="Contact Us"
        subtitle="We would love to hear from you"
        description="Send a message to management or request an appointment online."
        image={settings.homepage?.aboutImage || DEFAULT_SETTINGS.defaultImages.about}
        breadcrumb="Contact"
      />

      <section className="section-pad bg-ivory">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <span className="eyebrow">Get in touch</span>
            <h2 className="mt-3 text-3xl font-semibold text-navy">Send Us a Message</h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/70">
              For questions about the house, accommodation or private events, leave us a note and management will respond.
            </p>
            <div className="mt-8 space-y-4 rounded-2xl border border-navy/10 bg-white p-6">
              {settings.address && (
                <p className="flex gap-3 text-sm"><MapPin size={18} className="mt-0.5 shrink-0 text-gold" /><span>{settings.address}</span></p>
              )}
              {settings.phone && (
                <p className="flex gap-3 text-sm"><Phone size={18} className="mt-0.5 shrink-0 text-gold" /><a href={`tel:${settings.phone}`} className="hover:text-navy">{settings.phone}</a></p>
              )}
              {settings.email && (
                <p className="flex gap-3 text-sm"><Mail size={18} className="mt-0.5 shrink-0 text-gold" /><a href={`mailto:${settings.email}`} className="hover:text-navy">{settings.email}</a></p>
              )}
              {settings.receptionHours && (
                <p className="flex gap-3 text-sm"><Clock size={18} className="mt-0.5 shrink-0 text-gold" /><span className="whitespace-pre-line">{settings.receptionHours}</span></p>
              )}
              {!settings.address && !settings.phone && !settings.email && !settings.receptionHours && (
                <p className="text-sm leading-relaxed text-charcoal/65">
                  Direct contact details will be published here once configured by management. In the meantime, please use the form or the online appointment request.
                </p>
              )}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5 p-7 sm:p-9" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="input-label" htmlFor="contact-name">Full name *</label>
                <input
                  id="contact-name"
                  className="input-field"
                  {...register('name', { required: 'Name is required.', minLength: { value: 2, message: 'Name is too short.' } })}
                />
                {errors.name && <p className="input-error">{errors.name.message}</p>}
              </div>
              <div>
                <label className="input-label" htmlFor="contact-email">Email address *</label>
                <input
                  id="contact-email"
                  type="email"
                  className="input-field"
                  {...register('email', {
                    required: 'Email is required.',
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: 'Enter a valid email address.' },
                  })}
                />
                {errors.email && <p className="input-error">{errors.email.message}</p>}
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="input-label" htmlFor="contact-phone">Phone number (optional)</label>
                <input id="contact-phone" type="tel" className="input-field" {...register('phone')} />
                {errors.phone && <p className="input-error">{errors.phone.message}</p>}
              </div>
              <div>
                <label className="input-label" htmlFor="contact-subject">Subject *</label>
                <input
                  id="contact-subject"
                  className="input-field"
                  {...register('subject', { required: 'Subject is required.', minLength: { value: 3, message: 'Subject is too short.' } })}
                />
                {errors.subject && <p className="input-error">{errors.subject.message}</p>}
              </div>
            </div>
            <div>
              <label className="input-label" htmlFor="contact-message">Message *</label>
              <textarea
                id="contact-message"
                rows="6"
                className="input-field resize-y"
                {...register('message', { required: 'Message is required.', minLength: { value: 10, message: 'Please write at least 10 characters.' } })}
              />
              {errors.message && <p className="input-error">{errors.message.message}</p>}
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full sm:w-auto">
              {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Sending…</> : 'Send Message'}
            </button>
          </form>
        </div>
      </section>

      <ChannelBooking />
    </>
  );
}
