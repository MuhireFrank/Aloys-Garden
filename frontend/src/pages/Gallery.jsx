import { useMemo, useState } from 'react';
import { Expand } from 'lucide-react';
import { useSEO } from '../hooks/useSEO.js';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { galleryAPI } from '../services/endpoints.js';
import { GALLERY_CATEGORIES } from '../utils/format.js';
import { DEFAULT_SETTINGS, PLACEHOLDER_IMAGES } from '../assets/placeholderImages.js';
import PageHero from '../components/PageHero.jsx';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import GalleryLightbox from '../components/GalleryLightbox.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Gallery() {
  useSEO('Gallery', 'Browse photographs of bedrooms, gardens, interiors, dining and outdoor spaces at Aloys Garden House.');
  const { data, loading, error } = useAsyncData(() => galleryAPI.listPublic(), []);
  const [category, setCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const apiItems = data?.items || [];
  const localItems = PLACEHOLDER_IMAGES.gallery.map((item, index) => ({
    _id: `local-${index}`,
    imageUrl: item.url,
    caption: item.caption,
    category: item.category,
  }));
  const allItems = apiItems.length
    ? [...apiItems, ...localItems.filter((local) => !apiItems.some((item) => item.imageUrl === local.imageUrl))]
    : localItems;

  const filtered = useMemo(
    () => (category === 'All' ? allItems : allItems.filter((item) => item.category === category)),
    [allItems, category]
  );

  return (
    <>
      <PageHero
        title="Photo Gallery"
        subtitle="A visual tour"
        description="Explore the gardens, bedrooms, interiors and shared spaces of Aloys Garden House in Gasenyi, Bujumbura."
        image={DEFAULT_SETTINGS.defaultImages.gallery}
        breadcrumb="Gallery"
      />
      <section className="section-pad bg-ivory">
        <div className="container-x">
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {['All', ...GALLERY_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => { setCategory(cat); setLightboxIndex(null); }}
                className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-colors ${
                  category === cat ? 'bg-navy text-white' : 'border border-navy/15 bg-white text-navy hover:border-navy'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          {loading && <LoadingSpinner label="Loading gallery…" />}
          {!loading && error && <EmptyState title="Unable to load gallery" description={error} />}
          {!loading && !error && (filtered.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item, index) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group relative overflow-hidden rounded-2xl text-left focus-visible:outline-gold"
                >
                  <ImageWithFallback
                    src={item.imageUrl}
                    alt={item.caption || item.category}
                    className="h-64 w-full sm:h-72"
                    imgClassName="group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-navy-dark/75 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-navy opacity-0 transition-opacity group-hover:opacity-100">
                    <Expand size={15} />
                  </span>
                  <span className="absolute bottom-4 left-4 right-4 text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="block font-display text-lg">{item.caption || item.category}</span>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-gold">{item.category}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState title="No photographs in this category" description="Try another category or check back soon." />
          ))}
          <GalleryLightbox items={filtered} index={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
        </div>
      </section>
    </>
  );
}
