import mongoose from 'mongoose';

const gallerySchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true, trim: true },
    caption: { type: String, default: '', trim: true, maxlength: 200 },
    category: {
      type: String,
      enum: ['Bedrooms', 'Gardens', 'Interiors', 'Outdoor seating', 'Dining', 'Facilities'],
      default: 'Gardens',
    },
    displayOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

gallerySchema.index({ active: 1, displayOrder: 1 });

export default mongoose.model('Gallery', gallerySchema);
