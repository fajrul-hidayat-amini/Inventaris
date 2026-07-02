// ============================================================================
// Response Helper — Consistent JSON Response Builder
// ============================================================================
// Every API response must follow the same structure as defined in the
// approved API specification. These helper functions enforce that contract.
//
// Success: { success: true,  message, data, pagination? }
// Error:   { success: false, message, errors? }
// ============================================================================

/**
 * Send a success response.
 *
 * @param {object}      res        - Express response object
 * @param {number}      statusCode - HTTP status code (200, 201)
 * @param {string}      message    - Success message
 * @param {object|null} data       - Response payload
 * @param {object|null} pagination - Pagination metadata (optional)
 */
const sendSuccess = (res, statusCode, message, data = null, pagination = null) => {
  const response = {
    success: true,
    message,
    data,
  };

  if (pagination) {
    response.pagination = pagination;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send an error response.
 *
 * @param {object}      res        - Express response object
 * @param {number}      statusCode - HTTP status code (400, 401, 404, 409, 500)
 * @param {string}      message    - Error message
 * @param {object|null} errors     - Field-level validation errors (optional)
 */
const sendError = (res, statusCode, message, errors = null) => {
  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

module.exports = { sendSuccess, sendError };
