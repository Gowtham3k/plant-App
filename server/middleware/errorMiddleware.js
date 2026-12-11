const multer = require('multer');
const env = require('../config/env');

function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Image exceeds 5 MB limit.' : err.message;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier for ${err.path}.`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'record';
    message = `A record with that ${field} already exists.`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    details = Object.values(err.errors).map((v) => v.message);
    message = details[0] || 'Validation failed.';
  }

  const payload = { success: false, message };
  if (details) payload.details = details;
  if (env.nodeEnv === 'development' && statusCode >= 500) payload.stack = err.stack;
  res.status(statusCode).json(payload);
}

module.exports = { notFoundHandler, errorHandler };
