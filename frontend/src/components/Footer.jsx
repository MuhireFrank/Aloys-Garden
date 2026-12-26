import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';
import { NAV_LINKS, safeExternalUrl } from '../utils/format.js';
import { useSettings } from '../context/SettingsContext.jsx';

export default function Footer() {
  const { settings } = useSettings();
  const instagram = safeExternalUrl(settings.instagramLink);
  const facebook = safeExternalUrl(settings.facebookLink);
  const hasContact = Boolean(settings.address || settings.phone || settings.email || settings.receptionHours);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-dark text-white/80">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="[&_span]:!text-white">
            <BrandLogo light />
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/70">
            {settings.tagline || 'A peaceful garden retreat where comfort, elegance and warm hospitality meet.'}
          </p>
          {(instagram || facebook) && (
            <div className="mt-6 flex gap-3">
              {instagram && (
                <a
                  href={instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/25 px-4 py-1.5 text-xs font-medium text-white/90 transition-colors hover:border-gold hover:text-gold"
                >
                  Instagram
                </a>
              )}
              {facebook && (
                <a
                  href={facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/25 px-4 py-1.5 text-xs font-medium text-white/90 transition-colors hover:border-gold hover:text-gold"
                >
                  Facebook
                </a>
              )}
            </div>
          )}
        </div>

        <div>
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-gold">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="transition-colors hover:text-gold">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-gold">Contact</h3>
          {hasContact ? (
            <ul className="space-y-3 text-sm">
              {settings.address && <li className="flex gap-3"><MapPin size={17} className="mt-0.5 shrink-0 text-gold" /><span>{settings.address}</span></li>}
              {settings.phone && <li className="flex gap-3"><Phone size={17} className="mt-0.5 shrink-0 text-gold" /><a href={`tel:${settings.phone}`} className="hover:text-gold">{settings.phone}</a></li>}
              {settings.email && <li className="flex gap-3"><Mail size={17} className="mt-0.5 shrink-0 text-gold" /><a href={`mailto:${settings.email}`} className="hover:text-gold">{settings.email}</a></li>}
            </ul>
          ) : (
            <p className="text-sm leading-relaxed text-white/60">
              Contact details have not yet been published. Please use the online booking or contact form.
            </p>
          )}
        </div>

        <div>
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-gold">Reception Hours</h3>
          {settings.receptionHours ? (
            <p className="flex gap-3 text-sm leading-relaxed">
              <Clock size={17} className="mt-0.5 shrink-0 text-gold" />
              <span className="whitespace-pre-line">{settings.receptionHours}</span>
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-white/60">Reception hours will be announced soon.</p>
          )}
          <Link to="/appointments" className="btn-gold mt-6 text-xs">
            Request an Appointment
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {settings.businessName}. All rights reserved.</p>
          <Link to="/privacy" className="transition-colors hover:text-gold">Privacy Policy</Link>
        </div>
      </div>
    </footer>
  );
}
