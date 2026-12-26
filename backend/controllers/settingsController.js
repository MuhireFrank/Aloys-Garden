import Settings from '../models/Settings.js';
import { sendSuccess } from '../utils/apiResponse.js';

const PUBLIC_FIELDS = [
  'businessName',
  'tagline',
  'logo',
  'address',
  'phone',
  'email',
  'whatsappNumber',
  'instagramLink',
  'facebookLink',
  'receptionHours',
  'homepage',
  'defaultImages',
];

export async function getPublicSettings(req, res) {
  const settings = await Settings.getSettings();
  const publicSettings = {};
  PUBLIC_FIELDS.forEach((field) => {
    publicSettings[field] = settings[field];
  });
  return sendSuccess(res, { settings: publicSettings });
}

export async function getAdminSettings(req, res) {
  const settings = await Settings.getSettings();
  return sendSuccess(res, { settings });
}

const ALLOWED_UPDATES = [...PUBLIC_FIELDS];

export async function updateSettings(req, res) {
  const updates = {};
  for (const field of ALLOWED_UPDATES) {
    if (req.body?.[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }
  if (updates.homepage && typeof updates.homepage === 'object') {
    const current = await Settings.getSettings();
    updates.homepage = { ...current.homepage, ...updates.homepage };
  }
  if (updates.defaultImages && typeof updates.defaultImages === 'object') {
    const current = await Settings.getSettings();
    updates.defaultImages = { ...current.defaultImages, ...updates.defaultImages };
  }
  const settings = await Settings.findOneAndUpdate(
    { key: 'site' },
    { $set: updates },
    { returnDocument: 'after', upsert: true, runValidators: true }
  ).lean();
  return sendSuccess(res, { settings }, 'Website settings saved.');
}
