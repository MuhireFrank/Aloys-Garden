import app from '../app.js';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';

let ready = null;

export default async function handler(req, res) {
  if (!env.jwtSecret || !env.mongodbUri) {
    return res.status(500).json({
      success: false,
      message: 'Server environment variables (MONGODB_URI, JWT_SECRET) are not configured.',
    });
  }
  if (!ready) ready = connectDB().catch((error) => {
    ready = null;
    throw error;
  });
  try {
    await ready;
    return app(req, res);
  } catch (error) {
    console.error('[Vercel API] database connection error:', error.message);
    return res.status(503).json({
      success: false,
      message: 'Database is temporarily unavailable. Please try again shortly.',
    });
  }
}
