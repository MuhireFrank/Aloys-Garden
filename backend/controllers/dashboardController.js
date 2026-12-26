import Booking from '../models/Booking.js';
import ContactMessage from '../models/ContactMessage.js';
import Room from '../models/Room.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getDashboardStats(req, res) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalBookingRequests,
    pendingRequests,
    confirmedReservations,
    completedBookings,
    upcomingAppointments,
    unreadContactMessages,
    activeRooms,
    statusAggregation,
    typeAggregation,
    monthlyAggregation,
    recentBookings,
    recentMessages,
  ] = await Promise.all([
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'Pending' }),
    Booking.countDocuments({ status: 'Confirmed' }),
    Booking.countDocuments({ status: 'Completed' }),
    Booking.countDocuments({ status: 'Confirmed', appointmentDate: { $gte: today } }),
    ContactMessage.countDocuments({ read: false }),
    Room.countDocuments({ active: true, availabilityStatus: 'available' }),
    Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Booking.aggregate([{ $group: { _id: '$bookingType', count: { $sum: 1 } } }]),
    Booking.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Booking.find().populate('room', 'name').sort({ createdAt: -1 }).limit(6).lean(),
    ContactMessage.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  return sendSuccess(res, {
    stats: {
      totalBookingRequests,
      pendingRequests,
      confirmedReservations,
      completedBookings,
      upcomingAppointments,
      unreadContactMessages,
      activeRooms,
    },
    charts: {
      byStatus: statusAggregation,
      byType: typeAggregation,
      lastSevenDays: monthlyAggregation,
    },
    recentBookings,
    recentMessages,
  });
}
