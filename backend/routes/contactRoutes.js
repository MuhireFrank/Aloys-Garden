import { Router } from 'express';
import { createMessage, deleteMessage, listMessages, markRead } from '../controllers/contactController.js';
import { protect } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/rateLimit.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
router.post('/', contactLimiter, asyncHandler(createMessage));

router.get('/', protect, asyncHandler(listMessages));
router.patch('/:id/read', protect, asyncHandler(markRead));
router.delete('/:id', protect, asyncHandler(deleteMessage));

export default router;
