export const sendSuccess = (res, data = null, message = null, statusCode = 200) =>
  res.status(statusCode).json({
    success: true,
    ...(message ? { message } : {}),
    data,
  });

export const sendError = (res, message, statusCode = 400, details = null) =>
  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
