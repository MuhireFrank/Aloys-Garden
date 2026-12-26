import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'site' },
    businessName: {
      type: String,
      default: 'Aloys Garden House – Maison de Passage',
    },
    tagline: {
      type: String,
      default: 'A peaceful garden retreat where comfort, elegance and warm hospitality meet.',
    },
    logo: { type: String, default: '' },
    address: { type: String, default: 'Gasenyi, Bujumbura, Burundi' },
    phone: { type: String, default: '+19592001141' },
    email: { type: String, default: 'ahabonmana@yahoo.fr' },
    whatsappNumber: { type: String, default: '+19592001141' },
    instagramLink: { type: String, default: 'https://www.instagram.com/aloysgarden/' },
    facebookLink: { type: String, default: 'https://www.facebook.com/aloys.habonimana.52' },
    receptionHours: { type: String, default: '' },
    homepage: {
      heroTitle: { type: String, default: 'Welcome to Aloys Garden House' },
      heroSubtitle: { type: String, default: 'Maison de Passage · Gasenyi, Bujumbura' },
      heroDescription: {
        type: String,
        default: 'A peaceful garden retreat in Gasenyi, Bujumbura, Burundi. One Bedroom $10/night · Two Bedroom $20/night.',
      },
      heroImage: { type: String, default: '' },
      aboutTitle: { type: String, default: 'A House Built for Quiet Moments' },
      aboutDescription: {
        type: String,
        default: 'Located in Gasenyi, Bujumbura, Burundi, Aloys Garden House – Maison de Passage is a place to slow down, surrounded by gardens, thoughtful interiors and genuine hospitality.',
      },
      aboutImage: { type: String, default: '' },
      ctaTitle: { type: String, default: 'Your Next Peaceful Escape Awaits' },
      ctaDescription: {
        type: String,
        default: 'Book a One Bedroom room for $10/night or a Two Bedroom room for $20/night in Gasenyi, Bujumbura, Burundi.',
      },
    },
    defaultImages: {
      hero: { type: String, default: '' },
      about: { type: String, default: '' },
      room: { type: String, default: '' },
      gallery: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

settingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne({ key: 'site' }).lean();
  if (!settings) {
    settings = await this.create({ key: 'site' });
    return settings.toObject();
  }
  return settings;
};

export default mongoose.model('Settings', settingsSchema);
