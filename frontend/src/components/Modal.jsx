import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({ open, title, onClose, children, wide = false }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-dark/60 p-4 py-10 backdrop-blur-sm"
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`w-full rounded-2xl bg-white p-6 shadow-soft sm:p-8 ${wide ? 'max-w-3xl' : 'max-w-xl'}`}
          >
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-navy/10 pb-4">
              <h2 className="text-2xl font-semibold text-navy">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="text-charcoal/50 hover:text-navy">
                <X size={20} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
