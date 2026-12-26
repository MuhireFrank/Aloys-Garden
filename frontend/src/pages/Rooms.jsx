import { Link } from 'react-router-dom';
import { ArrowRight, BedDouble, Users } from 'lucide-react';
import { useSEO } from '../hooks/useSEO.js';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { roomAPI } from '../services/endpoints.js';
import { DEFAULT_SETTINGS, ROOM_RATES, SITE_INFO } from '../assets/placeholderImages.js';
import { formatNightlyRate } from '../utils/format.js';
import PageHero from '../components/PageHero.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import RoomCard from '../components/RoomCard.jsx';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Rooms() {
  useSEO(
    'Rooms & Accommodation',
    'One Bedroom $10/night and Two Bedroom $20/night at Aloys Garden House, Gasenyi, Bujumbura, Burundi.'
  );
  const { data, loading } = useAsyncData(() => roomAPI.listPublic(), []);
  const rooms = data?.rooms || [];
  const extraRooms = rooms.filter(
    (room) => !ROOM_RATES.some((offer) => room.name?.toLowerCase().includes(offer.name.toLowerCase().replace(' room', '')))
  );

  return (
    <>
      <PageHero
        title="Rooms & Accommodation"
        subtitle="A place to rest"
        description={`One Bedroom $10/night · Two Bedroom $20/night in ${SITE_INFO.address}.`}
        image={DEFAULT_SETTINGS.defaultImages.room}
        breadcrumb="Accommodation"
      />
      <section className="section-pad bg-ivory">
        <div className="container-x">
          <SectionHeading
            eyebrow="Stay with us"
            title="Choose Your Room"
            description="Rates are $10 per night for a One Bedroom room and $20 per night for a Two Bedroom room. Submit a booking request and management will confirm availability."
          />
          <div className="grid gap-7 md:grid-cols-2">
            {ROOM_RATES.map((offer) => (
              <article key={offer.id} className="card group flex h-full flex-col overflow-hidden">
                <ImageWithFallback
                  src={offer.images[0]}
                  alt={offer.name}
                  className="h-60 w-full sm:h-72"
                  imgClassName="group-hover:scale-105"
                />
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
                    <Link to={`/appointments?type=accommodation&roomOffer=${offer.id}`} className="btn-primary w-full">
                      <BedDouble size={16} /> Book Now <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {loading && <LoadingSpinner label="Loading additional accommodation…" />}
          {extraRooms.length > 0 && (
            <div className="mt-12">
              <h3 className="mb-6 text-2xl font-semibold text-navy">More Accommodation</h3>
              <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {extraRooms.map((room) => <RoomCard key={room._id} room={room} />)}
              </div>
            </div>
          )}
          {!loading && !extraRooms.length && (
            <EmptyState
              title="Need a custom stay?"
              description="Contact management for longer stays or special arrangements."
            />
          )}
        </div>
      </section>
    </>
  );
}
