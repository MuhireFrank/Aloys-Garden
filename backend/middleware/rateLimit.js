import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const base = {
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please wait a moment and try again.' },
  ...(env.nodeEnv === 'production' ? { trustProxy: 1 } : {}),
};

export const apiLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 300 });
export const authLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 20, skipSuccessfulRequests: true });
export const bookingLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 15 });
export const contactLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 10 });
