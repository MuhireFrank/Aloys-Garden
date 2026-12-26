import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';
import { NAV_LINKS } from '../utils/format.js';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const transparent = isHome && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        transparent ? 'bg-transparent py-5' : 'border-b border-navy/10 bg-ivory/95 py-3 shadow-card backdrop-blur-md'
      }`}
    >
      <nav className="container-x flex items-center justify-between gap-4" aria-label="Main navigation">
        <Link to="/" aria-label="Aloys Garden House home" className="relative z-10">
          <BrandLogo light={transparent} to={null} />
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative rounded-full px-3.5 py-2 text-[13px] font-medium tracking-wide transition-colors ${
                  transparent
                    ? isActive
                      ? 'text-gold'
                      : 'text-white/90 hover:text-gold'
                    : isActive
                    ? 'text-navy font-semibold'
                    : 'text-charcoal/75 hover:text-navy'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && <span className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-gold" />}
                </>
              )}
            </NavLink>
          ))}
          <Link to="/appointments" className="ml-3 btn-gold px-5 py-2.5 text-[13px]">
            Book Now
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full transition-colors lg:hidden ${
            transparent ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-navy/10 text-navy hover:bg-navy/20'
          }`}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-navy/10 bg-ivory lg:hidden"
          >
            <div className="container-x flex flex-col gap-1 py-5">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                      isActive ? 'bg-navy text-white' : 'text-navy hover:bg-navy/5'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Link to="/appointments" className="btn-gold mt-3 w-full">
                Book Now
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
