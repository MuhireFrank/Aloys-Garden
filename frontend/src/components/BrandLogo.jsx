import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext.jsx';

export default function BrandLogo({ light = false, compact = false, to = '/' }) {
  const { settings } = useSettings();
  const name = settings.businessName || 'Aloys Garden House';

  const content = (
    <span className="flex items-center gap-3">
      {settings.logo ? (
        <img src={settings.logo} alt={`${name} logo`} className="h-10 w-10 rounded-lg object-contain" />
      ) : (
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${light ? 'border-gold/60 bg-white/10' : 'border-navy/15 bg-navy'}`}>
          <svg viewBox="0 0 64 64" className="h-7 w-7" aria-hidden="true">
            <path d="M32 49V28" stroke="#C6A56A" strokeWidth="3" strokeLinecap="round" />
            <path d="M32 36C23 36 18 30 18 21c8 0 14 5 14 15Z" fill="#8FA9C4" />
            <path d="M32 31c0-9 5-15 14-15 0 9-5 15-14 15Z" fill="#C6A56A" />
            <path d="M22 49h20" stroke={light ? '#F7F4EC' : '#F7F4EC'} strokeWidth="2" strokeLinecap="round" opacity=".8" />
          </svg>
        </span>
      )}
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className={`font-display text-lg font-semibold tracking-wide ${light ? 'text-white' : 'text-navy'}`}>
            Aloys Garden House
          </span>
          <span className={`text-[10px] font-medium uppercase tracking-[0.28em] ${light ? 'text-gold' : 'text-gold'}`}>
            Maison de Passage
          </span>
        </span>
      )}
    </span>
  );

  if (to) {
    return (
      <Link to={to} aria-label={`${name} – Home`} className="inline-flex items-center rounded-lg focus-visible:outline-gold">
        {content}
      </Link>
    );
  }
  return content;
}
