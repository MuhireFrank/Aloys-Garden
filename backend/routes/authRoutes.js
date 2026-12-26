import { Router } from 'express';
import { login, logout, me } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();
router.post('/login', authLimiter, asyncHandler(login));
router.get('/me', protect, asyncHandler(me));
router.post('/logout', protect, asyncHandler(logout));

export default router;
