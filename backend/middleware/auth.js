import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { sendError } from '../utils/apiResponse.js';

function extractToken(req) {
  if (req.cookies?.adminToken) return req.cookies.adminToken;
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

export async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) throw new AppError('Authentication required.', 401);
    if (!env.jwtSecret) throw new AppError('Authentication is not configured on the server.', 500);

    let decoded;
    try {
      decoded = jwt.verify(token, env.jwtSecret);
    } catch {
      throw new AppError('Your session has expired. Please sign in again.', 401);
    }

    const admin = await Admin.findById(decoded.id).select('-passwordHash').lean();
    if (!admin) throw new AppError('Administrator account not found.', 401);

    req.admin = admin;
    next();
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return sendError(res, 'You do not have permission to perform this action.', 403);
    }
    next();
  };
}
