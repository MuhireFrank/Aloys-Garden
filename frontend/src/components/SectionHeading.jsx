import { motion } from 'framer-motion';

export default function SectionHeading({ eyebrow, title, description, align = 'center', light = false }) {
  const alignment = align === 'left' ? 'items-start text-left' : 'items-center text-center';
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5 }}
      className={`mb-12 flex flex-col ${alignment}`}
    >
      {eyebrow && <span className="eyebrow mb-3">{eyebrow}</span>}
      <h2 className={`max-w-3xl text-3xl font-semibold sm:text-4xl lg:text-[2.75rem] ${light ? 'text-white' : 'text-navy'}`}>
        {title}
      </h2>
      {description && (
        <p className={`mt-4 max-w-2xl text-base leading-relaxed ${light ? 'text-white/80' : 'text-charcoal/70'}`}>
          {description}
        </p>
      )}
      <span className={`mt-6 h-0.5 w-14 rounded-full bg-gold ${align === 'left' ? '' : 'mx-auto'}`} />
    </motion.div>
  );
}
