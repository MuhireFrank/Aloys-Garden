import { Router } from 'express';
import {
  createRequest,
  getBooking,
  listBookings,
  removeBooking,
  trackByReference,
  updateNotes,
  updateStatus,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/auth.js';
import { bookingLimiter } from '../middleware/rateLimit.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
router.post('/', bookingLimiter, asyncHandler(createRequest));
router.post('/track', bookingLimiter, asyncHandler(trackByReference));

router.get('/', protect, asyncHandler(listBookings));
router.get('/:id', protect, asyncHandler(getBooking));
router.patch('/:id/status', protect, asyncHandler(updateStatus));
router.patch('/:id/notes', protect, asyncHandler(updateNotes));
router.delete('/:id', protect, asyncHandler(removeBooking));

export default router;
