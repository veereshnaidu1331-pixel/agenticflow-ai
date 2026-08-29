const { validationResult } = require('express-validator');

/**
 * Validates express-validator rules and returns 400 if any errors
 */
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'VALIDATION_ERROR',
      message: 'Request payload failed validation requirements.',
      details: errors.array().map(e => ({ field: e.path || e.param, message: e.msg })),
    });
  }
  next();
}

/**
 * Global application error handler
 */
function errorHandler(err, req, res, next) {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);

  const statusCode = err.statusCode || (err.status >= 400 && err.status < 600 ? err.status : 500);

  // Special handled errors as required by spec
  if (err.message === 'INTEGRATION_NOT_CONNECTED') {
    return res.status(400).json({
      success: false,
      error: 'INTEGRATION_NOT_CONNECTED',
      message: 'The requested integration is not connected or requires OAuth reauthorization.',
    });
  }

  if (err.message === 'AUTH_EXPIRED') {
    return res.status(401).json({
      success: false,
      error: 'AUTH_EXPIRED',
      message: 'Integration access token has expired and refresh failed. Please reconnect.',
    });
  }

  return res.status(statusCode).json({
    success: false,
    error: err.code || 'INTERNAL_SERVER_ERROR',
    message: err.message || 'An unexpected error occurred while processing your request.',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
}

module.exports = {
  handleValidationErrors,
  errorHandler,
};
