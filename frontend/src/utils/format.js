export const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/rooms', label: 'Rooms & Accommodation' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/appointments', label: 'Appointments' },
  { to: '/contact', label: 'Contact' },
];

export const BOOKING_TYPES = [
  { value: 'accommodation', label: 'Accommodation reservation', description: 'An overnight stay in one of our rooms.' },
  { value: 'guesthouse_visit', label: 'Guesthouse visit', description: 'A visit to explore the house and gardens.' },
  { value: 'private_event', label: 'Private event', description: 'An intimate gathering or retreat.' },
  { value: 'special_occasion', label: 'Special occasion', description: 'A celebration or meaningful milestone.' },
  { value: 'general_appointment', label: 'General appointment', description: 'Any other arrangement with management.' },
];

export const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'];

export const GALLERY_CATEGORIES = [
  'Bedrooms',
  'Gardens',
  'Interiors',
  'Outdoor seating',
  'Dining',
  'Facilities',
];

export function bookingTypeLabel(type) {
  return BOOKING_TYPES.find((t) => t.value === type)?.label || type?.replace(/_/g, ' ') || '';
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatTime(value) {
  if (!value) return '';
  return value;
}

export function formatPrice(value) {
  if (value === null || value === undefined || value === '') return 'Price on request';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

export function formatNightlyRate(value) {
  if (value === null || value === undefined || value === '') return 'Price on request';
  return `${formatPrice(value)} / night`;
}

export function normalizePhone(number) {
  return String(number || '').replace(/[^\d]/g, '');
}

export function buildWhatsAppLink(whatsappNumber, message) {
  const digits = normalizePhone(whatsappNumber);
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoLink(email, subject, body) {
  if (!email) return '';
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function safeExternalUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
  return '';
}

export function instagramDirectUrl(url) {
  const safe = safeExternalUrl(url);
  if (!safe) return '';
  const match = safe.match(/^https?:\/\/(?:www\.)?instagram\.com\/([a-z0-9._]+)\/?/i);
  return match ? `https://ig.me/m/${match[1]}` : safe;
}

export const btnClasses = {
  primary: 'btn-primary',
  gold: 'btn-gold',
  outline: 'btn-outline',
  light: 'btn-light',
  danger: 'btn-danger',
};

export function statusClasses(status) {
  return {
    Pending: 'bg-amber-100 text-amber-900 border-amber-200',
    Confirmed: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    Completed: 'bg-sky-100 text-sky-900 border-sky-200',
    Cancelled: 'bg-stone-100 text-stone-700 border-stone-200',
    Rejected: 'bg-red-100 text-red-900 border-red-200',
  }[status] || 'bg-stone-100 text-stone-700 border-stone-200';
}
