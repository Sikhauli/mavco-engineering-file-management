// Enhanced error handler middleware
const multer = require('multer');

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// Error response helper
const sendErrorResponse = (res, statusCode, message, error = null) => {
  const response = {
    status: 'error',
    message: message
  };
  
  // Include error details in development
  if (process.env.NODE_ENV === 'development' && error) {
    response.error = error.message;
    response.stack = error.stack;
  }
  
  return res.status(statusCode).json(response);
};

// Handle Multer errors (file upload)
const handleMulterError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    console.log('Multer error:', error?.message);
    
    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        return sendErrorResponse(res, 400, 'File size is too large. Maximum size is 10MB.');
      case 'LIMIT_FILE_COUNT':
        return sendErrorResponse(res, 400, 'Too many files. File limit reached.');
      case 'LIMIT_UNEXPECTED_FILE':
        return sendErrorResponse(res, 400, 'Invalid file format or unexpected field.');
      default:
        return sendErrorResponse(res, 400, 'File upload error occurred.');
    }
  }
  next(error);
};

// Handle MongoDB/Mongoose errors
const handleMongoError = (error, res) => {
  // Duplicate key error
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    return sendErrorResponse(
      res,
      400,
      `A record with this ${field} already exists. Please use a different ${field}.`
    );
  }
  
  // Validation error
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map(err => err.message);
    return sendErrorResponse(res, 400, `Validation failed: ${errors.join(', ')}`);
  }
  
  // Cast error (invalid ObjectId)
  if (error.name === 'CastError') {
    return sendErrorResponse(res, 400, `Invalid ${error.path}: ${error.value}`);
  }
  
  return null;
};

// Handle JWT errors
const handleJWTError = (error, res) => {
  if (error.name === 'JsonWebTokenError') {
    return sendErrorResponse(res, 401, 'Invalid authentication token. Please login again.');
  }
  
  if (error.name === 'TokenExpiredError') {
    return sendErrorResponse(res, 401, 'Your session has expired. Please login again.');
  }
  
  return null;
};

// Main error handler
const errorHandler = (error, req, res, next) => {
  console.error('Error caught in error handler:', {
    message: error.message,
    stack: error.stack,
    url: req.originalUrl,
    method: req.method
  });
  
  // Handle known operational errors
  if (error.isOperational) {
    return sendErrorResponse(res, error.statusCode, error.message);
  }
  
  // Handle MongoDB/Mongoose errors
  const mongoResponse = handleMongoError(error, res);
  if (mongoResponse) return mongoResponse;
  
  // Handle JWT errors
  const jwtResponse = handleJWTError(error, res);
  if (jwtResponse) return jwtResponse;
  
  // Default error response for unknown errors
  return sendErrorResponse(
    res,
    error.statusCode || 500,
    error.message || 'An unexpected error occurred. Please try again later.',
    error
  );
};

// 404 Not Found handler
const notFoundHandler = (req, res, next) => {
  const error = new AppError(
    `Cannot ${req.method} ${req.originalUrl}. Route not found.`,
    404
  );
  next(error);
};

// Async error wrapper
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  AppError,
  errorHandler,
  handleMulterError,
  notFoundHandler,
  asyncHandler
};
