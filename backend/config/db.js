import mongoose from 'mongoose';
import { env } from './env.js';

let cachedConnection = null;

export async function connectDB() {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI is not configured. Copy backend/.env.example to backend/.env and set it.');
  }

  mongoose.set('strictQuery', true);
  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] connection error:', err.message);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] disconnected');
  });

  cachedConnection = await mongoose.connect(env.mongodbUri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10,
  });
  console.log('[MongoDB] connected');
  return cachedConnection;
}
