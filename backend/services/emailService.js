import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (!env.smtp.host || !env.smtp.from) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    });
  }
  return transporter;
}

function bookingDetails(booking, settings) {
  const dateText = booking.appointmentDate
    ? new Date(booking.appointmentDate).toISOString().slice(0, 10)
    : 'To be arranged';

  return [
    `Booking reference: ${booking.reference}`,
    `Status: ${booking.status}`,
    `Booking type: ${booking.bookingType.replace(/_/g, ' ')}`,
    `Name: ${booking.customerName}`,
    `Email: ${booking.email}`,
    `Phone: ${booking.phone}`,
    ...(booking.roomLabel ? [`Room: ${booking.roomLabel}`] : []),
    `Preferred date: ${dateText}${booking.appointmentTime ? ` at ${booking.appointmentTime}` : ''}`,
    ...(booking.checkInDate ? [`Check-in: ${new Date(booking.checkInDate).toISOString().slice(0, 10)}`] : []),
    ...(booking.checkOutDate ? [`Check-out: ${new Date(booking.checkOutDate).toISOString().slice(0, 10)}`] : []),
    `Number of guests: ${booking.guests}`,
    ...(booking.specialRequests ? [`Additional requests: ${booking.specialRequests}`] : []),
    '',
    settings.businessName,
  ].join('\n');
}

export async function sendBookingAcknowledgement(booking, settings) {
  const transport = getTransporter();
  if (!transport) return false;

  await transport.sendMail({
    from: env.smtp.from,
    to: booking.email,
    subject: `Booking request received – ${booking.reference} | ${settings.businessName}`,
    text: [
      `Dear ${booking.customerName},`,
      '',
      `Thank you for contacting ${settings.businessName}. Your booking request has been received and is currently Pending review by management.`,
      '',
      bookingDetails(booking, settings),
      '',
      'This is not a confirmed reservation. Management will review your request and contact you with the outcome.',
    ].join('\n'),
  });
  return true;
}

export async function sendBookingNotification(booking, settings) {
  const transport = getTransporter();
  if (!transport || !settings.email) return false;

  await transport.sendMail({
    from: env.smtp.from,
    to: settings.email,
    replyTo: booking.email,
    subject: `New ${booking.status} booking request – ${booking.reference} | ${settings.businessName}`,
    text: [
      'A new booking request has been submitted on the website and is awaiting review.',
      '',
      bookingDetails(booking, settings),
    ].join('\n'),
  });
  return true;
}

export async function sendBookingConfirmation(booking, settings) {
  const transport = getTransporter();
  if (!transport) return false;

  await transport.sendMail({
    from: env.smtp.from,
    to: booking.email,
    subject: `Booking confirmed – ${booking.reference} | ${settings.businessName}`,
    text: [
      `Dear ${booking.customerName},`,
      '',
      `Your booking request with ${settings.businessName} has been confirmed by management.`,
      '',
      bookingDetails(booking, settings),
      '',
      'We look forward to welcoming you.',
    ].join('\n'),
  });
  return true;
}
