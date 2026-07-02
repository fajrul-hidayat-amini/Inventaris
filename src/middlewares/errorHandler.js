// ============================================================================
// Global Error Handler Middleware
// ============================================================================
// This is the LAST middleware in the Express pipeline. It catches all errors
// thrown or passed via next(error) from any route or middleware.
//
// It formats every error into the approved API response structure:
//   { success: false, message: "...", errors?: { field: ["..."] } }
//
// Error types handled:
//   1. AppError       — our custom business errors (known status + message)
//   2. PostgreSQL     — constraint violations (23xxx error codes)
//   3. JWT            — token verification failures
//   4. JSON parse     — malformed request body
//   5. Unknown        — everything else → 500 Internal Server Error
// ============================================================================

const { HTTP_STATUS, MESSAGES, PG_ERROR_CODES } = require('../constants');
const { sendError } = require('../utils/responseHelper');
const AppError = require('../errors/AppError');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  // Log error in development for debugging
  if (process.env.NODE_ENV === 'development') {
    console.error('─── Error ───────────────────────────────────────');
    console.error('Message:', err.message);
    console.error('Stack:', err.stack);
    console.error('─────────────────────────────────────────────────');
  }

  // 1. Custom AppError — thrown intentionally by our services/controllers
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  // 2. PostgreSQL constraint violation errors (code starts with "23")
  if (err.code && err.code.startsWith('23')) {
    return handleDatabaseError(err, res);
  }

  // 3. JSON parse error — malformed request body
  if (err.type === 'entity.parse.failed') {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Invalid JSON in request body');
  }

  // 4. JWT errors
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, HTTP_STATUS.UNAUTHORIZED, MESSAGES.UNAUTHORIZED);
  }
  if (err.name === 'TokenExpiredError') {
    return sendError(res, HTTP_STATUS.UNAUTHORIZED, MESSAGES.TOKEN_EXPIRED);
  }

  // 5. Unknown / unexpected error — never leak internal details
  return sendError(res, HTTP_STATUS.INTERNAL_ERROR, MESSAGES.INTERNAL_ERROR);
};

/**
 * Handle PostgreSQL-specific errors and map them to API responses.
 */
function handleDatabaseError(err, res) {
  switch (err.code) {
    case PG_ERROR_CODES.UNIQUE_VIOLATION:
      return sendError(
        res,
        HTTP_STATUS.CONFLICT,
        extractUniqueViolationMessage(err)
      );

    case PG_ERROR_CODES.FOREIGN_KEY_VIOLATION:
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        'Referenced resource does not exist'
      );

    case PG_ERROR_CODES.CHECK_VIOLATION:
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        'Data validation failed at database level'
      );

    case PG_ERROR_CODES.NOT_NULL_VIOLATION:
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        `Missing required field: ${err.column || 'unknown'}`
      );

    default:
      return sendError(res, HTTP_STATUS.INTERNAL_ERROR, MESSAGES.INTERNAL_ERROR);
  }
}

/**
 * Extract a human-readable message from PostgreSQL's unique violation detail.
 * PostgreSQL's `detail` field contains info like:
 *   "Key (email)=(john@example.com) already exists."
 */
function extractUniqueViolationMessage(err) {
  const detail = err.detail || '';

  if (detail.includes('email')) return MESSAGES.EMAIL_ALREADY_EXISTS;
  if (detail.includes('sku')) return MESSAGES.SKU_ALREADY_EXISTS;
  if (detail.includes('name')) return 'A record with this name already exists';

  return 'A record with this value already exists';
}

module.exports = errorHandler;
