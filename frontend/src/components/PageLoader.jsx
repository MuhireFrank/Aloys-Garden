import LoadingSpinner from './LoadingSpinner.jsx';

export default function PageLoader({ label = 'Loading page…' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ivory">
      <span className="font-display text-2xl font-semibold text-navy">Aloys Garden House</span>
      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">Maison de Passage</span>
      <LoadingSpinner label={label} className="py-2" />
    </div>
  );
}
