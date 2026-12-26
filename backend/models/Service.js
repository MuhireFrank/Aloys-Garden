import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    image: { type: String, default: '' },
    price: { type: Number, default: null, min: 0 },
    active: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

serviceSchema.index({ active: 1, displayOrder: 1 });

export default mongoose.model('Service', serviceSchema);
