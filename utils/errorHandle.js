// utils/errorHandle.js

/**
 * Error handler middleware for Express applications
 * Handles 404 errors and other application errors
 */

/**
 * 404 Not Found handler
 * Use this middleware after all your routes
 */
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Global error handler
 * Use this as the last middleware in your app
 */
const errorHandler = (err, req, res, next) => {
  // Set status code
  const statusCode = err.statusCode || res.statusCode || 500;
  
  // Log error for debugging
  console.error(`[Error ${statusCode}]:`, err.message);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      error: err
    })
  });
};

/**
 * Async handler wrapper
 * Wraps async route handlers to catch errors automatically
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Custom error class for application-specific errors
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Common error creators
 */
const createError = {
  badRequest: (message = 'Bad Request') => new AppError(message, 400),
  unauthorized: (message = 'Unauthorized') => new AppError(message, 401),
  forbidden: (message = 'Forbidden') => new AppError(message, 403),
  notFound: (message = 'Not Found') => new AppError(message, 404),
  conflict: (message = 'Conflict') => new AppError(message, 409),
  internal: (message = 'Internal Server Error') => new AppError(message, 500)
};

module.exports = {
  notFoundHandler,
  errorHandler,
  asyncHandler,
  AppError,
  createError
};
