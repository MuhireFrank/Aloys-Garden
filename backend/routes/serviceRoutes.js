import { Router } from 'express';
import {
  createService,
  deleteService,
  listAllServices,
  listPublicServices,
  updateService,
} from '../controllers/serviceController.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
router.get('/', asyncHandler(listPublicServices));
router.get('/admin/all', protect, asyncHandler(listAllServices));
router.post('/', protect, asyncHandler(createService));
router.put('/:id', protect, asyncHandler(updateService));
router.delete('/:id', protect, asyncHandler(deleteService));

export default router;
