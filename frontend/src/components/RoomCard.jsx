import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, BedDouble, Users } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback.jsx';
import { formatNightlyRate } from '../utils/format.js';
import { DEFAULT_SETTINGS } from '../assets/placeholderImages.js';

export default function RoomCard({ room }) {
  const image = room.images?.[0] || DEFAULT_SETTINGS.defaultImages.room;
  const unavailable = !room.active || room.availabilityStatus !== 'available';

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45 }}
      className="card group flex h-full flex-col overflow-hidden transition-shadow duration-300 hover:shadow-soft"
    >
      <Link to={`/rooms/${room._id}`} className="block overflow-hidden" aria-label={`View details for ${room.name}`}>
        <ImageWithFallback
          src={image}
          alt={room.name}
          className="h-60 w-full sm:h-64"
          imgClassName="group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-2xl font-semibold text-navy">{room.name}</h3>
          <span className="shrink-0 rounded-full bg-navy/5 px-3 py-1 text-xs font-semibold text-navy">
            {formatNightlyRate(room.price)}
          </span>
        </div>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-charcoal/70">{room.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(room.amenities || []).slice(0, 4).map((amenity) => (
            <span key={amenity} className="rounded-full border border-navy/10 bg-ivory px-2.5 py-1 text-[11px] text-navy/80">
              {amenity}
            </span>
          ))}
        </div>
        <div className="mt-5 flex items-center gap-4 border-t border-navy/10 pt-4 text-xs text-charcoal/65">
          <span className="flex items-center gap-1.5"><Users size={15} className="text-gold" /> Up to {room.capacity} guest{room.capacity > 1 ? 's' : ''}</span>
          <span className="flex items-center gap-1.5"><BedDouble size={15} className="text-gold" /> {unavailable ? 'Currently unavailable' : 'Available'}</span>
        </div>
        <div className="mt-5 flex flex-wrap gap-2.5 pt-1">
          <Link to={`/rooms/${room._id}`} className="btn-outline flex-1 px-4 py-2.5 text-xs">
            View Details <ArrowUpRight size={14} />
          </Link>
          <Link
            to={`/appointments?type=accommodation&room=${room._id}`}
            className={`btn-primary flex-1 px-4 py-2.5 text-xs ${unavailable ? 'pointer-events-none opacity-50' : ''}`}
            aria-disabled={unavailable}
          >
            {unavailable ? 'Unavailable' : 'Book Now'}
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
