export const BOOKING_TYPES = [
  'accommodation',
  'guesthouse_visit',
  'private_event',
  'special_occasion',
  'general_appointment',
];

export const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'];

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export function startOfDay(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
}

export function startOfToday() {
  return startOfDay(new Date());
}

export function isValidFutureDate(value, allowToday = true) {
  const day = startOfDay(value);
  if (!day) return false;
  const today = startOfToday();
  return allowToday ? day >= today : day > today;
}

export function parseDateOnly(value) {
  if (!value || typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function validateContactFields({ name, email, phone }, requirePhone = true) {
  const errors = [];
  if (!name || String(name).trim().length < 2 || String(name).trim().length > 100) {
    errors.push('Full name must be between 2 and 100 characters.');
  }
  if (!email || !EMAIL_REGEX.test(String(email).trim())) {
    errors.push('Please provide a valid email address.');
  }
  if (requirePhone && (!phone || String(phone).trim().length < 7 || String(phone).trim().length > 30)) {
    errors.push('Please provide a valid phone number (7–30 characters).');
  }
  return errors;
}
