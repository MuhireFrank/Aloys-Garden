import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BedDouble, Leaf, MapPin, Sparkles, Users } from 'lucide-react';
import { useSettings } from '../context/SettingsContext.jsx';
import { DEFAULT_SETTINGS, PLACEHOLDER_IMAGES, ROOM_RATES, SITE_INFO } from '../assets/placeholderImages.js';
import { roomAPI, serviceAPI, galleryAPI } from '../services/endpoints.js';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { useSEO } from '../hooks/useSEO.js';
import { formatNightlyRate } from '../utils/format.js';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import RoomCard from '../components/RoomCard.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import GalleryLightbox from '../components/GalleryLightbox.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Home() {
  useSEO(
    null,
    'Aloys Garden House – Maison de Passage in Gasenyi, Bujumbura, Burundi. One Bedroom $10/night, Two Bedroom $20/night. Peaceful garden retreat and warm hospitality.'
  );
  const { settings } = useSettings();
  const home = { ...DEFAULT_SETTINGS.homepage, ...(settings.homepage || {}) };
  const heroImage = home.heroImage || settings.defaultImages?.hero || DEFAULT_SETTINGS.defaultImages.hero;
  const address = settings.address || SITE_INFO.address;

  const { data: roomsData } = useAsyncData(() => roomAPI.listPublic(), []);
  const { data: servicesData } = useAsyncData(() => serviceAPI.listPublic(), []);
  const { data: galleryData } = useAsyncData(() => galleryAPI.listPublic(), []);

  const rooms = roomsData?.rooms || [];
  const extraRooms = rooms.filter((room) => !ROOM_RATES.some((offer) => room.name?.toLowerCase().includes(offer.name.toLowerCase().replace(' room', ''))));
  const services = servicesData?.services || [];
  const gallery = galleryData?.items || [];

  return (
    <>
      <section className="relative flex min-h-[92vh] items-center overflow-hidden bg-navy-dark">
        <ImageWithFallback
          src={heroImage}
          alt="Aloys Garden House in Gasenyi, Bujumbura, Burundi"
          eager
          className="absolute inset-0 h-full w-full"
          imgClassName="scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-dark/85 via-navy-dark/55 to-navy-dark/25" />
        <div className="container-x relative z-10 py-32">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl"
          >
            <span className="eyebrow inline-flex items-center gap-2">
              <Leaf size={15} /> Maison de Passage
            </span>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
              <MapPin size={14} className="text-gold" /> {address}
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.12] text-white sm:text-6xl lg:text-[4.3rem]">
              {home.heroTitle}
            </h1>
            <p className="mt-3 font-display text-2xl italic text-gold sm:text-3xl">{home.heroSubtitle}</p>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              {home.heroDescription}
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/appointments" className="btn-gold">
                Book Your Room <ArrowRight size={16} />
              </Link>
              <Link to="/about" className="btn-light">
                Explore Our House
              </Link>
            </div>
          </motion.div>
        </div>
        <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/60 sm:flex">
          <span className="text-[10px] uppercase tracking-[0.25em]">Scroll</span>
          <span className="h-8 w-px bg-gold/70" />
        </div>
      </section>

      <section className="section-pad bg-ivory">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55 }}
            className="grid grid-cols-2 gap-3 sm:gap-4"
          >
            <ImageWithFallback
              src={home.aboutImage || settings.defaultImages?.about || DEFAULT_SETTINGS.defaultImages.about}
              alt="Aloys Garden House garden residence"
              className="col-span-2 h-64 rounded-2xl shadow-soft sm:h-80"
            />
            <ImageWithFallback
              src={PLACEHOLDER_IMAGES.gallery[4].url}
              alt="Outdoor seating at Aloys Garden House"
              className="h-40 rounded-2xl shadow-card sm:h-48"
            />
            <ImageWithFallback
              src={PLACEHOLDER_IMAGES.gallery[5].url}
              alt="Interior details at Aloys Garden House"
              className="h-40 rounded-2xl shadow-card sm:h-48"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55 }}
          >
            <span className="eyebrow">Our hospitality</span>
            <h2 className="mt-3 text-3xl font-semibold text-navy sm:text-4xl">{home.aboutTitle}</h2>
            <span className="mt-5 block h-0.5 w-14 rounded-full bg-gold" />
            <p className="mt-6 text-base leading-relaxed text-charcoal/75">
              {home.aboutDescription}
            </p>
            <p className="mt-4 text-base leading-relaxed text-charcoal/75">
              Every stay and visit is shaped around calm, comfort and personal attention — from the quiet garden paths in Gasenyi to the welcoming interiors and the care our guests receive.
            </p>
            <div className="mt-8 flex flex-wrap gap-6">
              <span className="flex items-center gap-2 text-sm text-navy"><Leaf size={18} className="text-gold" /> Peaceful gardens</span>
              <span className="flex items-center gap-2 text-sm text-navy"><Sparkles size={18} className="text-gold" /> Thoughtful comfort</span>
              <span className="flex items-center gap-2 text-sm text-navy"><MapPin size={18} className="text-gold" /> {address}</span>
            </div>
            <Link to="/about" className="btn-primary mt-9">
              Learn More <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="section-pad bg-white" id="rooms-and-rates">
        <div className="container-x">
          <SectionHeading
            eyebrow="Rooms & Nightly Rates"
            title="Simple, Comfortable accommodation"
            description="One Bedroom $10 per night · Two Bedroom $20 per night. Book online and our team will confirm your stay."
          />
          <div className="grid gap-7 md:grid-cols-2">
            {ROOM_RATES.map((offer) => (
              <article key={offer.id} className="card group flex h-full flex-col overflow-hidden transition-shadow duration-300 hover:shadow-soft">
                <Link
                  to={`/appointments?type=accommodation&roomOffer=${offer.id}`}
                  className="block overflow-hidden"
                  aria-label={`Book ${offer.name}`}
                >
                  <ImageWithFallback
                    src={offer.images[0]}
                    alt={offer.name}
                    className="h-60 w-full sm:h-72"
                    imgClassName="group-hover:scale-105"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-2xl font-semibold text-navy">{offer.name}</h3>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-charcoal/65">
                        <Users size={14} className="text-gold" /> Up to {offer.capacity} guests
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white">
                      {formatNightlyRate(offer.price)}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-charcoal/75">{offer.description}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {offer.amenities.map((amenity) => (
                      <span key={amenity} className="rounded-full border border-navy/10 bg-ivory px-2.5 py-1 text-[11px] text-navy/80">
                        {amenity}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto pt-6">
                    <Link
                      to={`/appointments?type=accommodation&roomOffer=${offer.id}`}
                      className="btn-primary w-full"
                    >
                      <BedDouble size={16} /> Book {offer.name} <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {extraRooms.length > 0 && (
            <div className="mt-12">
              <h3 className="mb-6 text-2xl font-semibold text-navy">More Accommodation</h3>
              <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {extraRooms.map((room) => <RoomCard key={room._id} room={room} />)}
              </div>
            </div>
          )}
          <div className="mt-10 text-center">
            <Link to="/rooms" className="btn-outline">
              View All Accommodation <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section-pad bg-ivory">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our Services"
            title="Experiences Shaped Around You"
            description="From quiet garden moments to private gatherings, every service is delivered with warm, attentive hospitality."
          />
          {services.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.slice(0, 6).map((service, index) => <ServiceCard key={service._id} service={service} index={index} />)}
            </div>
          ) : (
            <EmptyState title="Services coming soon" description="Our services will be listed here shortly." />
          )}
          <div className="mt-10 text-center">
            <Link to="/services" className="btn-outline">
              Explore All Services <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <GalleryPreview items={gallery} />

      <section className="relative overflow-hidden bg-navy py-20 sm:py-24">
        <ImageWithFallback
          src={settings.defaultImages?.gallery || DEFAULT_SETTINGS.defaultImages.gallery}
          alt="Garden guesthouse setting in Gasenyi, Bujumbura"
          className="absolute inset-0 h-full w-full opacity-25"
        />
        <div className="container-x relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <span className="eyebrow inline-flex items-center gap-2"><MapPin size={14} /> {address}</span>
            <h2 className="mx-auto mt-3 max-w-3xl text-3xl font-semibold text-white sm:text-5xl">
              {home.ctaTitle}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/80">
              {home.ctaDescription}
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link to="/appointments" className="btn-gold">
                Book an Appointment <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="btn-light">
                Contact Management
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

function GalleryPreview({ items }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const localPhotos = PLACEHOLDER_IMAGES.gallery.map((item, index) => ({
    _id: `local-${index}`,
    imageUrl: item.url,
    caption: item.caption,
    category: item.category,
  }));
  const extraPhotos = items
    .filter((item) => !localPhotos.some((local) => local.imageUrl === item.imageUrl))
    .map((item) => ({ ...item, _id: item._id || item.imageUrl }));
  const preview = [...localPhotos, ...extraPhotos];

  return (
    <section className="section-pad bg-white">
      <div className="container-x">
        <SectionHeading
          eyebrow="Gallery"
          title="A Glimpse of the House"
          description="Bedrooms, gardens, interiors and shared spaces — click any photograph to view it full size."
        />
        {preview.length ? (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {preview.map((item, index) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className={`group relative overflow-hidden rounded-2xl text-left focus-visible:outline-gold ${
                    index === 0 ? 'col-span-2 row-span-2 h-64 sm:h-80 lg:h-[26rem]' : 'h-32 sm:h-40 lg:h-[12.5rem]'
                  }`}
                >
                  <ImageWithFallback
                    src={item.imageUrl}
                    alt={item.caption || item.category}
                    className="h-full w-full"
                    imgClassName="group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-navy-dark/70 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  <span className="absolute bottom-3 left-4 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                    {item.caption || item.category}
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link to="/gallery" className="btn-outline">
                View Full Gallery <ArrowRight size={16} />
              </Link>
            </div>
            <GalleryLightbox items={preview} index={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
          </>
        ) : (
          <EmptyState title="Photographs coming soon" description="Our gallery will be published shortly." />
        )}
      </div>
    </section>
  );
}
