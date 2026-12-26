import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback.jsx';
import { DEFAULT_SETTINGS } from '../assets/placeholderImages.js';

const SERVICE_BOOKING_TYPE = {
  Accommodation: 'accommodation',
  'Garden experience': 'guesthouse_visit',
  'Guest reception': 'general_appointment',
  'Private events': 'private_event',
  'Special occasions': 'special_occasion',
};

export default function ServiceCard({ service, index = 0 }) {
  const type = SERVICE_BOOKING_TYPE[service.name] || 'general_appointment';
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      className="card group overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
    >
      <ImageWithFallback
        src={service.image || DEFAULT_SETTINGS.defaultImages.gallery}
        alt={service.name}
        className="h-48 w-full"
        imgClassName="group-hover:scale-105"
      />
      <div className="p-6">
        <span className="eyebrow text-[10px]">0{index + 1}</span>
        <h3 className="mt-2 text-xl font-semibold text-navy">{service.name}</h3>
        <p className="mt-3 text-sm leading-relaxed text-charcoal/70">{service.description}</p>
        <Link
          to={`/appointments?type=${type}&service=${encodeURIComponent(service.name)}`}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition-colors hover:text-gold"
        >
          Request this service <ArrowUpRight size={15} />
        </Link>
      </div>
    </motion.article>
  );
}
