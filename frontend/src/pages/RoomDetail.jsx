import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Users } from 'lucide-react';
import { useSEO } from '../hooks/useSEO.js';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { roomAPI } from '../services/endpoints.js';
import { formatPrice } from '../utils/format.js';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function RoomDetail() {
  const { id } = useParams();
  useSEO('Room Details', 'View room details, amenities and booking options at Aloys Garden House.');
  const { data, loading, error } = useAsyncData(() => roomAPI.getPublic(id), [id]);
  const room = data?.room;

  if (loading) return <LoadingSpinner label="Loading room…" className="min-h-[70vh]" />;
  if (error || !room) {
    return (
      <div className="container-x py-32">
        <EmptyState
          title="Room not found"
          description={error || 'This room may no longer be available.'}
          action={<Link to="/rooms" className="btn-primary">Back to Rooms</Link>}
        />
      </div>
    );
  }

  const unavailable = !room.active || room.availabilityStatus !== 'available';

  return (
    <div className="bg-ivory pb-20 pt-28">
      <div className="container-x">
        <Link to="/rooms" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-navy hover:text-gold">
          <ArrowLeft size={16} /> All Rooms
        </Link>
        <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <ImageWithFallback
              src={room.images?.[0]}
              alt={room.name}
              eager
              className="h-80 w-full rounded-2xl shadow-soft sm:h-[440px]"
            />
            {room.images?.length > 1 && (
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {room.images.slice(1).map((src, index) => (
                  <ImageWithFallback key={`${src}-${index}`} src={src} alt={`${room.name} view ${index + 2}`} className="h-32 rounded-xl" />
                ))}
              </div>
            )}
          </div>
          <div className="card h-fit p-8">
            <span className="eyebrow">Accommodation</span>
            <h1 className="mt-2 text-3xl font-semibold text-navy sm:text-4xl">{room.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-charcoal/70">
              <span className="flex items-center gap-1.5"><Users size={17} className="text-gold" /> Up to {room.capacity} guest{room.capacity > 1 ? 's' : ''}</span>
              <span className="font-semibold text-navy">{formatPrice(room.price)}</span>
            </div>
            <p className="mt-6 text-sm leading-relaxed text-charcoal/75">{room.description}</p>
            <h2 className="mt-7 text-lg font-semibold text-navy">Amenities</h2>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {(room.amenities || []).map((amenity) => (
                <li key={amenity} className="flex items-center gap-2 text-sm text-charcoal/75">
                  <Check size={16} className="shrink-0 text-gold" /> {amenity}
                </li>
              ))}
            </ul>
            <div className="mt-8 border-t border-navy/10 pt-6">
              <p className="text-xs leading-relaxed text-charcoal/60">
                Submitting a request does not confirm a reservation. Management reviews availability and confirms your stay.
              </p>
              <Link
                to={`/appointments?type=accommodation&room=${room._id}`}
                aria-disabled={unavailable}
                className={`btn-primary mt-5 w-full ${unavailable ? 'pointer-events-none opacity-50' : ''}`}
              >
                {unavailable ? 'Currently Unavailable' : 'Request This Room'} <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
