import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel, loading = false, danger = false }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/60 p-4 backdrop-blur-sm"
          onClick={onCancel}
          role="presentation"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-soft"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-full ${danger ? 'bg-red-100 text-red-700' : 'bg-navy/10 text-navy'}`}>
                  <AlertTriangle size={20} />
                </span>
                <h3 id="confirm-title" className="text-xl font-semibold text-navy">{title}</h3>
              </div>
              <button type="button" onClick={onCancel} aria-label="Close" className="text-charcoal/50 hover:text-navy">
                <X size={18} />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-charcoal/75">{message}</p>
            <div className="mt-7 flex justify-end gap-3">
              <button type="button" onClick={onCancel} className="btn-outline px-5 py-2.5" disabled={loading}>
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className={danger ? 'btn-danger' : 'btn-primary'}
              >
                {loading ? 'Working…' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
