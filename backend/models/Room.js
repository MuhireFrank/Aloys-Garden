import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    price: { type: Number, default: null, min: 0 },
    capacity: { type: Number, required: true, min: 1, max: 50 },
    amenities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    availabilityStatus: {
      type: String,
      enum: ['available', 'unavailable'],
      default: 'available',
    },
    active: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

roomSchema.index({ active: 1, displayOrder: 1 });

export default mongoose.model('Room', roomSchema);
