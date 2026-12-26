import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSEO } from '../hooks/useSEO.js';

export default function NotFound() {
  useSEO('Page Not Found');
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-ivory px-5 pt-24 text-center">
      <span className="font-display text-7xl font-semibold text-gold">404</span>
      <h1 className="mt-4 text-3xl font-semibold text-navy">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-charcoal/65">The page you are looking for may have moved or no longer exists.</p>
      <Link to="/" className="btn-primary mt-8"><ArrowLeft size={16} /> Return Home</Link>
    </div>
  );
}
