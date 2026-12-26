import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import Admin from '../models/Admin.js';
import Room from '../models/Room.js';
import Service from '../models/Service.js';
import Gallery from '../models/Gallery.js';
import Settings from '../models/Settings.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const images = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../shared/placeholderImages.json'), 'utf8')
);
const siteInfo = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../shared/siteInfo.json'), 'utf8')
);

const SAMPLE_ROOMS = siteInfo.roomOffers.map((offer, index) => ({
  name: offer.name,
  description: offer.description,
  price: offer.price,
  capacity: offer.capacity,
  amenities: offer.amenities,
  images: offer.images,
  availabilityStatus: 'available',
  active: true,
  displayOrder: index + 1,
}));

const SAMPLE_SERVICES = [
  {
    name: 'Accommodation',
    description: 'Comfortable, carefully prepared rooms for a peaceful overnight stay.',
    image: images.services[0],
    price: null,
    active: true,
    displayOrder: 1,
  },
  {
    name: 'Garden Experience',
    description: 'Unwind among shaded paths, greenery and quiet outdoor corners.',
    image: images.services[1],
    price: null,
    active: true,
    displayOrder: 2,
  },
  {
    name: 'Guest Reception',
    description: 'A warm welcome and personal attention throughout your visit.',
    image: images.services[2],
    price: null,
    active: true,
    displayOrder: 3,
  },
  {
    name: 'Private Events',
    description: 'An intimate garden setting for gatherings, celebrations and retreats.',
    image: images.services[3],
    price: null,
    active: true,
    displayOrder: 4,
  },
  {
    name: 'Special Occasions',
    description: 'Thoughtful arrangements for anniversaries, birthdays and milestones.',
    image: images.services[4],
    price: null,
    active: true,
    displayOrder: 5,
  },
  {
    name: 'Dining & Refreshments',
    description: 'Seasonal meals and refreshments served in the dining room or garden.',
    image: images.services[5],
    price: null,
    active: true,
    displayOrder: 6,
  },
];

async function seed() {
  await connectDB();

  if (!env.adminEmail || !env.adminPassword) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running the seed script.');
  }

  const passwordHash = await bcrypt.hash(env.adminPassword, 12);
  await Admin.findOneAndUpdate(
    { email: env.adminEmail.toLowerCase() },
    { $set: { name: env.adminName, passwordHash, role: 'superadmin' } },
    { upsert: true, returnDocument: 'after' }
  );
  console.log('[Seed] Administrator ready:', env.adminEmail);

  if ((await Room.countDocuments()) === 0) {
    await Room.insertMany(SAMPLE_ROOMS);
    console.log('[Seed] Inserted rooms: One Bedroom $10/night, Two Bedroom $20/night');
  } else {
    for (const offer of siteInfo.roomOffers) {
      await Room.findOneAndUpdate(
        { name: offer.name },
        {
          $set: {
            description: offer.description,
            price: offer.price,
            capacity: offer.capacity,
            amenities: offer.amenities,
            images: offer.images,
            active: true,
            availabilityStatus: 'available',
          },
        },
        { upsert: true }
      );
    }
    console.log('[Seed] Updated room rates: One Bedroom $10/night, Two Bedroom $20/night');
  }
  if ((await Service.countDocuments()) === 0) {
    await Service.insertMany(SAMPLE_SERVICES);
    console.log('[Seed] Inserted services');
  }
  if ((await Gallery.countDocuments()) === 0) {
    await Gallery.insertMany(
      images.gallery.map((item, index) => ({
        imageUrl: item.url,
        caption: item.caption,
        category: item.category,
        displayOrder: index + 1,
        active: true,
      }))
    );
    console.log('[Seed] Inserted gallery photographs');
  }

  await Settings.findOneAndUpdate(
    { key: 'site' },
    {
      $set: {
        address: siteInfo.address,
        email: 'ahabonmana@yahoo.fr',
        phone: '+19592001141',
        whatsappNumber: '+19592001141',
        instagramLink: 'https://www.instagram.com/aloysgarden/',
        facebookLink: 'https://www.facebook.com/aloys.habonimana.52',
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
      },
    },
    { upsert: true, returnDocument: 'after' }
  );
  console.log(`[Seed] Settings ready: ${siteInfo.address} · ahabonmana@yahoo.fr · +19592001141`);

  console.log('[Seed] Done.');
  process.exit(0);
}

seed().catch((error) => {
  console.error('[Seed] Failed:', error.message);
  process.exit(1);
});
