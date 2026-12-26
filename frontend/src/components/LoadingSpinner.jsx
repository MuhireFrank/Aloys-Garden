export default function LoadingSpinner({ label = 'Loading…', className = '' }) {
  return (
    <div role="status" className={`flex items-center justify-center gap-3 py-12 text-sm text-navy/70 ${className}`}>
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-navy/20 border-t-navy" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
