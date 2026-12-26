import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    customerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    bookingType: {
      type: String,
      required: true,
      enum: [
        'accommodation',
        'guesthouse_visit',
        'private_event',
        'special_occasion',
        'general_appointment',
      ],
    },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', default: null },
    roomLabel: { type: String, default: '', trim: true, maxlength: 120 },
    appointmentDate: { type: Date, required: true },
    appointmentTime: { type: String, default: '' },
    checkInDate: { type: Date, default: null },
    checkOutDate: { type: Date, default: null },
    guests: { type: Number, required: true, min: 1 },
    specialRequests: { type: String, default: '', trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'],
      default: 'Pending',
    },
    internalNotes: { type: String, default: '', trim: true, maxlength: 3000 },
  },
  { timestamps: true }
);

bookingSchema.index({ status: 1, appointmentDate: 1 });
bookingSchema.index({ room: 1, checkInDate: 1, checkOutDate: 1, status: 1 });
bookingSchema.index({ email: 1, createdAt: -1 });

export default mongoose.model('Booking', bookingSchema);
