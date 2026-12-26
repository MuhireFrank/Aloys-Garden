import Booking from '../models/Booking.js';
import Settings from '../models/Settings.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { BOOKING_STATUSES } from '../utils/validators.js';
import { assertCanConfirm, generateBookingReference, validateBookingRequest } from '../services/bookingService.js';
import { sendBookingAcknowledgement, sendBookingConfirmation, sendBookingNotification } from '../services/emailService.js';
import { env } from '../config/env.js';

function publicBookingView(booking) {
  return {
    reference: booking.reference,
    customerName: booking.customerName,
    bookingType: booking.bookingType,
    roomLabel: booking.roomLabel,
    appointmentDate: booking.appointmentDate,
    appointmentTime: booking.appointmentTime,
    checkInDate: booking.checkInDate,
    checkOutDate: booking.checkOutDate,
    guests: booking.guests,
    status: booking.status,
    createdAt: booking.createdAt,
  };
}

export async function createRequest(req, res) {
  const normalized = await validateBookingRequest(req.body || {});
  const reference = await generateBookingReference();

  const booking = await Booking.create({ ...normalized, reference, status: 'Pending' });

  let notificationSent = false;
  let emailSent = false;
  try {
    const settings = await Settings.getSettings();
    if (!env.smtp.host || !env.smtp.from) {
      console.warn('[Email] SMTP is not configured; booking saved to admin inbox only.');
    } else {
      try {
        notificationSent = await sendBookingNotification(booking, settings);
      } catch (error) {
        console.error('[Email] owner notification failed:', error.message);
      }
      try {
        emailSent = await sendBookingAcknowledgement(booking, settings);
      } catch (error) {
        console.error('[Email] acknowledgement failed:', error.message);
      }
    }
  } catch (error) {
    console.error('[Email] notification setup failed:', error.message);
  }

  return sendSuccess(
    res,
    { booking: publicBookingView(booking), notificationSent, emailSent },
    'Your booking request has been received. It is Pending review by management.',
    201
  );
}

export async function trackByReference(req, res) {
  const { reference, email } = req.body || {};
  if (!reference || !email) throw new AppError('Please provide your booking reference and email address.', 400);
  const booking = await Booking.findOne({
    reference: String(reference).trim().toUpperCase(),
    email: String(email).trim().toLowerCase(),
  }).lean();
  if (!booking) throw new AppError('No booking found matching that reference and email.', 404);
  return sendSuccess(res, { booking: publicBookingView(booking) });
}

export async function listBookings(req, res) {
  const { search, status, bookingType, dateFrom, dateTo, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (status) {
    if (!BOOKING_STATUSES.includes(status)) throw new AppError('Invalid status filter.', 400);
    filter.status = status;
  }
  if (bookingType) filter.bookingType = bookingType;
  if (dateFrom || dateTo) {
    filter.appointmentDate = {};
    if (dateFrom) filter.appointmentDate.$gte = new Date(dateFrom);
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      filter.appointmentDate.$lte = end;
    }
  }
  if (search) {
    const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ customerName: regex }, { reference: regex }, { email: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('room', 'name')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    bookings,
    pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  });
}

export async function getBooking(req, res) {
  const booking = await Booking.findById(req.params.id).populate('room', 'name capacity').lean();
  if (!booking) throw new AppError('Booking not found.', 404);
  return sendSuccess(res, { booking });
}

export async function updateStatus(req, res) {
  const { status } = req.body || {};
  if (!BOOKING_STATUSES.includes(status)) throw new AppError('Invalid booking status.', 400);
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError('Booking not found.', 404);

  if (status === 'Confirmed') await assertCanConfirm(booking);

  booking.status = status;
  await booking.save();

  if (status === 'Confirmed') {
    try {
      const settings = await Settings.getSettings();
      await sendBookingConfirmation(booking, settings);
    } catch (error) {
      console.error('[Email] confirmation failed:', error.message);
    }
  }

  return sendSuccess(res, { booking }, `Booking marked as ${status}.`);
}

export async function updateNotes(req, res) {
  const { internalNotes } = req.body || {};
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    { internalNotes: String(internalNotes || '').trim() },
    { returnDocument: 'after', runValidators: true }
  ).lean();
  if (!booking) throw new AppError('Booking not found.', 404);
  return sendSuccess(res, { booking }, 'Internal notes updated.');
}

export async function removeBooking(req, res) {
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) throw new AppError('Booking not found.', 404);
  return sendSuccess(res, null, 'Booking deleted.');
}
