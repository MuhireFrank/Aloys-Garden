import { Router } from 'express';
import { getAdminSettings, getPublicSettings, updateSettings } from '../controllers/settingsController.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
router.get('/', asyncHandler(getPublicSettings));
router.get('/admin', protect, asyncHandler(getAdminSettings));
router.put('/', protect, asyncHandler(updateSettings));

export default router;
