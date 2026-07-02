// ============================================================================
// AppError — Custom Application Error Class
// ============================================================================
// Thrown by services and middleware to represent expected business errors.
// The global error handler recognizes this class and formats the response
// according to the approved API response structure.
//
// Usage:
//   throw new AppError(404, 'Product not found');
//   throw new AppError(400, 'Validation failed', { name: ['Name is required'] });
// ============================================================================

class AppError extends Error {
  /**
   * @param {number} statusCode - HTTP status code (400, 401, 404, 409, etc.)
   * @param {string} message    - Human-readable error message
   * @param {object} errors     - Optional field-level validation errors
   */
  constructor(statusCode, message, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // Distinguishes expected errors from programming bugs
    this.errors = errors;

    // Captures the stack trace, excluding the constructor call from it
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
