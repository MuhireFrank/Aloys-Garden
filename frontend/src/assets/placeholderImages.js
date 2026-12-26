import images from '../../../shared/placeholderImages.json';
import siteInfo from '../../../shared/siteInfo.json';

export const PLACEHOLDER_IMAGES = images;
export const SITE_INFO = siteInfo;
export const ROOM_RATES = siteInfo.roomOffers;
export const FALLBACK_IMAGE = '/images/placeholder.svg';

export const DEFAULT_SETTINGS = {
  businessName: 'Aloys Garden House – Maison de Passage',
  tagline: 'A peaceful garden retreat where comfort, elegance and warm hospitality meet.',
  logo: '',
  address: siteInfo.address,
  phone: '+19592001141',
  email: 'ahabonmana@yahoo.fr',
  whatsappNumber: '+19592001141',
  instagramLink: '',
  facebookLink: '',
  receptionHours: '',
  homepage: {
    heroTitle: 'Welcome to Aloys Garden House',
    heroSubtitle: 'Maison de Passage · Gasenyi, Bujumbura',
    heroDescription:
      'A peaceful garden retreat in Gasenyi, Bujumbura, Burundi. One Bedroom $10/night · Two Bedroom $20/night.',
    heroImage: images.hero,
    aboutTitle: 'A House Built for Quiet Moments',
    aboutDescription:
      'Located in Gasenyi, Bujumbura, Burundi, Aloys Garden House – Maison de Passage is a place to slow down, surrounded by gardens, thoughtful interiors and genuine hospitality.',
    aboutImage: images.about,
    ctaTitle: 'Your Next Peaceful Escape Awaits',
    ctaDescription:
      'Book a One Bedroom room for $10/night or a Two Bedroom room for $20/night in Gasenyi, Bujumbura, Burundi.',
  },
  defaultImages: {
    hero: images.hero,
    about: images.about,
    room: images.rooms[0],
    gallery: images.gallery[3].url,
  },
};

export function resolveImage(src, fallback = FALLBACK_IMAGE) {
  return src || fallback;
}
