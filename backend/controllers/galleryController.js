import Gallery from '../models/Gallery.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';

const CATEGORIES = ['Bedrooms', 'Gardens', 'Interiors', 'Outdoor seating', 'Dining', 'Facilities'];

function cleanGalleryData(body) {
  const data = {
    imageUrl: String(body.imageUrl || '').trim(),
    caption: String(body.caption || '').trim(),
    category: CATEGORIES.includes(body.category) ? body.category : 'Gardens',
    displayOrder: Number(body.displayOrder) || 0,
  };
  if (body.active !== undefined) data.active = Boolean(body.active);
  return data;
}

export async function listPublicGallery(req, res) {
  const items = await Gallery.find({ active: true }).sort({ displayOrder: 1, createdAt: 1 }).lean();
  return sendSuccess(res, { items });
}

export async function listAllGallery(req, res) {
  const items = await Gallery.find().sort({ displayOrder: 1, createdAt: 1 }).lean();
  return sendSuccess(res, { items });
}

export async function createGalleryItem(req, res) {
  const data = cleanGalleryData(req.body || {});
  if (!data.imageUrl) throw new AppError('Image URL is required.', 400);
  const item = await Gallery.create(data);
  return sendSuccess(res, { item }, 'Gallery photograph added.', 201);
}

export async function updateGalleryItem(req, res) {
  const data = cleanGalleryData(req.body || {});
  if (!data.imageUrl) throw new AppError('Image URL is required.', 400);
  const item = await Gallery.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after', runValidators: true }).lean();
  if (!item) throw new AppError('Gallery item not found.', 404);
  return sendSuccess(res, { item }, 'Gallery photograph updated.');
}

export async function deleteGalleryItem(req, res) {
  const item = await Gallery.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Gallery item not found.', 404);
  return sendSuccess(res, null, 'Gallery photograph deleted.');
}
