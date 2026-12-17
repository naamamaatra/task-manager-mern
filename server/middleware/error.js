const { validationResult } = require('express-validator');

// Use after a validator chain: returns 400 with field errors if any failed.
function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  return res.status(400).json({
    message: 'Validation failed',
    errors: result.array().map((e) => ({ field: e.path, message: e.msg })),
  });
}

function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message || 'Server error';

  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id';
  } else if (err.code === 11000) {
    status = 409;
    message = 'Email already registered';
  } else if (err.name === 'ValidationError') {
    status = 400;
  }

  if (status === 500) console.error(err);
  res.status(status).json({ message });
}

module.exports = { validate, notFound, errorHandler };
