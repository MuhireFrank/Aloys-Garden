import crypto from 'crypto';
import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import { AppError } from '../utils/AppError.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteInfo = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../shared/siteInfo.json'), 'utf8')
);
import {
  BOOKING_TYPES,
  EMAIL_REGEX,
  TIME_REGEX,
  parseDateOnly,
  validateContactFields,
} from '../utils/validators.js';

export async function generateBookingReference() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const random = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
    const reference = `AGH-${datePart}-${random}`;
    const exists = await Booking.exists({ reference });
    if (!exists) return reference;
  }
  throw new AppError('Unable to generate a unique booking reference. Please try again.', 500);
}

export async function validateBookingRequest(payload) {
  const errors = validateContactFields(
    { name: payload.customerName, email: payload.email, phone: payload.phone },
    true
  );

  if (!BOOKING_TYPES.includes(payload.bookingType)) {
    errors.push('Please select a valid booking type.');
  }

  const guests = Number(payload.guests);
  if (!Number.isInteger(guests) || guests < 1 || guests > 50) {
    errors.push('Number of guests must be a whole number between 1 and 50.');
  }

  const todayUTC = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
  const isAccommodation = payload.bookingType === 'accommodation';
  const appointmentDate = parseDateOnly(isAccommodation ? payload.checkInDate : payload.appointmentDate);
  if (!appointmentDate) {
    errors.push(isAccommodation ? 'Please provide a valid check-in date.' : 'Please provide a valid preferred date.');
  } else if (appointmentDate < todayUTC) {
    errors.push(isAccommodation ? 'Check-in date cannot be in the past.' : 'Bookings cannot be made for past dates.');
  }

  if (payload.appointmentTime && !TIME_REGEX.test(payload.appointmentTime)) {
    errors.push('Please provide a valid preferred time (HH:MM).');
  }

  let room = null;
  let roomLabel = '';
  let checkInDate = null;
  let checkOutDate = null;

  if (isAccommodation) {
    const offer = siteInfo.roomOffers.find((item) => item.name === payload.roomLabel);
    if (payload.room && /^[a-fA-F0-9]{24}$/.test(String(payload.room))) {
      room = await Room.findById(payload.room);
      if (!room || !room.active || room.availabilityStatus !== 'available') {
        errors.push('The selected room is currently not available.');
      } else {
        roomLabel = room.name;
      }
    } else if (offer) {
      roomLabel = offer.name;
    } else {
      errors.push('Please select a room.');
    }

    checkInDate = parseDateOnly(payload.checkInDate);
    checkOutDate = parseDateOnly(payload.checkOutDate);

    if (!checkOutDate) {
      errors.push('Please provide a valid check-out date.');
    }
    if (checkInDate && checkOutDate && checkOutDate <= checkInDate) {
      errors.push('Check-out date must be after check-in date.');
    }
    const capacity = room ? room.capacity : offer?.capacity;
    if (capacity && Number.isInteger(guests) && guests > capacity) {
      errors.push(`The selected room accommodates up to ${capacity} guest(s).`);
    }
  }

  if (errors.length) throw new AppError(errors.join(' '), 400, errors);

  const effectiveAppointmentDate =
    payload.bookingType === 'accommodation' ? checkInDate : appointmentDate;

  if (payload.bookingType === 'accommodation' && room) {
    const conflict = await Booking.findOne({
      room: room._id,
      status: 'Confirmed',
      checkInDate: { $lt: checkOutDate },
      checkOutDate: { $gt: checkInDate },
    });
    if (conflict) {
      throw new AppError('The selected room is already reserved for those dates. Please choose different dates or another room.', 409);
    }
  } else if (payload.appointmentTime) {
    const conflict = await Booking.findOne({
      bookingType: payload.bookingType,
      appointmentDate: effectiveAppointmentDate,
      appointmentTime: payload.appointmentTime,
      status: 'Confirmed',
    });
    if (conflict) {
      throw new AppError('A confirmed appointment already exists at this date and time. Please choose another time.', 409);
    }
  }

  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
  const duplicate = await Booking.findOne({
    email: String(payload.email).trim().toLowerCase(),
    bookingType: payload.bookingType,
    appointmentDate: effectiveAppointmentDate,
    createdAt: { $gte: tenMinutesAgo },
  });
  if (duplicate) {
    throw new AppError('A similar booking request was already submitted recently. Please wait before submitting again.', 409);
  }

  return {
    customerName: String(payload.customerName).trim(),
    email: String(payload.email).trim().toLowerCase(),
    phone: String(payload.phone).trim(),
    bookingType: payload.bookingType,
    room: room ? room._id : null,
    roomLabel,
    appointmentDate: effectiveAppointmentDate,
    appointmentTime: payload.appointmentTime || '',
    checkInDate,
    checkOutDate,
    guests,
    specialRequests: String(payload.specialRequests || '').trim(),
  };
}

export async function assertCanConfirm(booking) {
  if (booking.status === 'Confirmed') return;
  if (booking.bookingType === 'accommodation' && booking.room && booking.checkInDate && booking.checkOutDate) {
    const conflict = await Booking.findOne({
      _id: { $ne: booking._id },
      room: booking.room,
      status: 'Confirmed',
      checkInDate: { $lt: booking.checkOutDate },
      checkOutDate: { $gt: booking.checkInDate },
    });
    if (conflict) {
      throw new AppError('Cannot confirm: another confirmed booking overlaps these room dates.', 409);
    }
    const room = await Room.findById(booking.room);
    if (!room || !room.active || room.availabilityStatus !== 'available') {
      throw new AppError('Cannot confirm: the associated room is unavailable.', 409);
    }
  } else if (booking.appointmentTime) {
    const conflict = await Booking.findOne({
      _id: { $ne: booking._id },
      bookingType: booking.bookingType,
      appointmentDate: booking.appointmentDate,
      appointmentTime: booking.appointmentTime,
      status: 'Confirmed',
    });
    if (conflict) {
      throw new AppError('Cannot confirm: another confirmed appointment exists at this date and time.', 409);
    }
  }
}
