import { Router } from 'express';
import {
  createGalleryItem,
  deleteGalleryItem,
  listAllGallery,
  listPublicGallery,
  updateGalleryItem,
} from '../controllers/galleryController.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
router.get('/', asyncHandler(listPublicGallery));
router.get('/admin/all', protect, asyncHandler(listAllGallery));
router.post('/', protect, asyncHandler(createGalleryItem));
router.put('/:id', protect, asyncHandler(updateGalleryItem));
router.delete('/:id', protect, asyncHandler(deleteGalleryItem));

export default router;
