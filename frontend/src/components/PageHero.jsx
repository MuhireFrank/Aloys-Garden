import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback.jsx';

export default function PageHero({ title, subtitle, description, image, breadcrumb }) {
  return (
    <section className="relative flex min-h-[52vh] items-end overflow-hidden bg-navy-dark pb-16 pt-36 sm:pb-20">
      <ImageWithFallback
        src={image}
        alt={title}
        eager
        className="absolute inset-0 h-full w-full"
        imgClassName="scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-navy-dark/50 to-navy-dark/30" />
      <div className="container-x relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          {breadcrumb && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">{breadcrumb}</p>}
          <h1 className="max-w-3xl text-4xl font-semibold text-white sm:text-5xl lg:text-6xl">{title}</h1>
          {subtitle && <p className="mt-2 font-display text-xl italic text-gold sm:text-2xl">{subtitle}</p>}
          {description && <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85">{description}</p>}
          <Link to="/appointments" className="btn-gold mt-8">
            Book an Appointment <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
