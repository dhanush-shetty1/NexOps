const AppError = require('../utils/AppError');

function notFoundHandler(req, _res, next) {
  next(new AppError(404, 'NOT_FOUND', `Route not found: ${req.method} ${req.originalUrl}`));
}

// Central error handler: maps Zod, Mongoose, duplicate-key, and CastError into a consistent JSON shape.
function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = `Invalid identifier for field "${err.path}"`;
    details = null;
  } else if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_KEY';
    const fields = Object.keys(err.keyPattern || err.keyValue || {});
    const fieldName = fields[0] || 'resource';
    message = `A record with that ${fieldName} already exists`;
    details = fields.map((f) => ({ field: f, message: `${f} must be unique` }));
  }

  const response = {
    success: false,
    error: {
      code,
      message,
      details,
    },
  };

  // Never leak stack traces in production.
  if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
    response.error.stack = err.stack;
  }

  return res.status(statusCode).json(response);
}

module.exports = { notFoundHandler, errorHandler };
