import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  const details = statusCode < 500 ? err.details || undefined : undefined;
  if (statusCode >= 500 && process.env.NODE_ENV === 'production') {
    message = 'An unexpected server error occurred. Please try again later.';
  }

  // Map common PostgreSQL constraint error codes
  if (err.code === '23505') {
    statusCode = 409;
    if (err.constraint === 'uq_active_doctor_slot') {
      message = 'This doctor and time slot is already booked. Please choose another slot.';
    } else if (err.constraint && err.constraint.includes('email')) {
      message = 'An account or record with this email already exists.';
    } else {
      message = 'A duplicate record already exists.';
    }
  } else if (err.code === '23503') {
    statusCode = 400;
    message = 'Referenced hospital, doctor, or patient record does not exist.';
  } else if (err.code === '22P02' || err.code === '23514') {
    statusCode = 400;
    message = 'Invalid input format or value out of allowed range.';
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[MediRescue API Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(req.requestId ? { requestId: req.requestId } : {}),
  });
}
