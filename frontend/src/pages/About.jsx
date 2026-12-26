import { Link } from 'react-router-dom';
import { ArrowRight, HeartHandshake, Leaf, MapPin, Sun } from 'lucide-react';
import { useSEO } from '../hooks/useSEO.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { DEFAULT_SETTINGS, PLACEHOLDER_IMAGES, SITE_INFO } from '../assets/placeholderImages.js';
import PageHero from '../components/PageHero.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import GalleryLightbox from '../components/GalleryLightbox.jsx';
import { useState } from 'react';

export default function About() {
  useSEO(
    'About Us',
    'Discover the story, gardens, rooms and hospitality of Aloys Garden House – Maison de Passage in Gasenyi, Bujumbura, Burundi.'
  );
  const { settings } = useSettings();
  const home = { ...DEFAULT_SETTINGS.homepage, ...(settings.homepage || {}) };
  const address = settings.address || SITE_INFO.address;
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const photos = PLACEHOLDER_IMAGES.gallery.map((item, index) => ({
    _id: `about-photo-${index}`,
    imageUrl: item.url,
    caption: item.caption,
    category: item.category,
  }));

  return (
    <>
      <PageHero
        title="About Our House"
        subtitle="Maison de Passage · Gasenyi, Bujumbura"
        description="A sanctuary of calm, nature and warm hospitality in Burundi."
        image={home.aboutImage || settings.defaultImages?.about || DEFAULT_SETTINGS.defaultImages.about}
        breadcrumb="About Us"
      />

      <section className="section-pad bg-ivory">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading eyebrow="Our story" title={home.aboutTitle} align="left" />
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-navy/15 bg-white px-4 py-1.5 text-xs font-semibold text-navy">
              <MapPin size={14} className="text-gold" /> {address}
            </p>
            <p className="mt-5 text-base leading-relaxed text-charcoal/75">{home.aboutDescription}</p>
            <p className="mt-4 text-base leading-relaxed text-charcoal/75">
              Conceived as a maison de passage — a house for journeys and pauses — Aloys Garden House brings together generous interiors, shaded greenery and an unhurried pace. Choose a One Bedroom room for $10 per night or a Two Bedroom room for $20 per night, and let our team make your stay effortless and genuinely welcoming.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/appointments" className="btn-primary">Book a Room <ArrowRight size={16} /></Link>
              <Link to="/gallery" className="btn-outline">Explore the Gallery</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ImageWithFallback
              src={PLACEHOLDER_IMAGES.hero}
              alt="Aloys Garden House in Gasenyi, Bujumbura"
              className="h-72 rounded-2xl shadow-card sm:h-96"
            />
            <ImageWithFallback
              src={PLACEHOLDER_IMAGES.gallery[5].url}
              alt="Interior space at Aloys Garden House"
              className="mt-10 h-72 rounded-2xl shadow-card sm:h-96"
            />
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-x">
          <SectionHeading eyebrow="Our values" title="Hospitality With Intention" />
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { icon: Leaf, title: 'Nature & Calm', text: 'Garden surroundings designed for quiet walks, fresh air and restorative stillness.' },
              { icon: HeartHandshake, title: 'Warm Welcome', text: 'Personal attention and thoughtful service from the moment you arrive.' },
              { icon: Sun, title: 'Comfort & Elegance', text: 'One Bedroom $10/night and Two Bedroom $20/night, with spaces made for lingering.' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="card p-8 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy/5 text-navy">
                  <Icon size={26} className="text-gold" />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-navy">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/70">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-ivory">
        <div className="container-x">
          <SectionHeading
            eyebrow="Photo tour"
            title="Every Corner of the House"
            description="Our gardens, bedrooms and interiors — click any photograph to view it full size."
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {photos.map((item, index) => (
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
          <GalleryLightbox items={photos} index={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
        </div>
      </section>
    </>
  );
}
