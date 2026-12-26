import { Router } from 'express';
import {
  createRoom,
  deleteRoom,
  getPublicRoom,
  listAllRooms,
  listPublicRooms,
  updateRoom,
} from '../controllers/roomController.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
router.get('/', asyncHandler(listPublicRooms));
router.get('/:id', asyncHandler(getPublicRoom));

router.get('/admin/all', protect, asyncHandler(listAllRooms));
router.post('/', protect, asyncHandler(createRoom));
router.put('/:id', protect, asyncHandler(updateRoom));
router.delete('/:id', protect, asyncHandler(deleteRoom));

export default router;
