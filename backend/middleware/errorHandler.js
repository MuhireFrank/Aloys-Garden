import { sendError } from '../utils/apiResponse.js';

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export function notFound(req, res) {
  return sendError(res, `Endpoint not found: ${req.method} ${req.originalUrl}`, 404);
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.name === 'CastError') {
    return sendError(res, 'Invalid identifier format.', 400);
  }
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return sendError(res, 'Validation failed.', 400, details);
  }
  if (err.code === 11000) {
    return sendError(res, 'A record with these details already exists.', 409);
  }
  if (err.type === 'entity.parse.failed') {
    return sendError(res, 'Invalid JSON in request body.', 400);
  }

  const status = err.statusCode || 500;
  if (status >= 500) console.error('[Server error]', err);
  return sendError(res, status >= 500 ? 'An unexpected error occurred. Please try again.' : err.message, status);
}
