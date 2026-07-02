// ============================================================================
// Validate Request Middleware
// ============================================================================
// Runs after express-validator rules and checks for validation errors.
// If errors exist, formats them into the approved API response structure
// with field-level error grouping:
//
//   {
//     "success": false,
//     "message": "Validation failed",
//     "errors": {
//       "name": ["Name is required", "Name must be between 2 and 200 characters"],
//       "price": ["Price must be greater than 0"]
//     }
//   }
//
// Usage in routes:
//   router.post('/', [...validationRules], validateRequest, controller.create);
// ============================================================================

const { validationResult } = require('express-validator');
const { HTTP_STATUS, MESSAGES } = require('../constants');
const { sendError } = require('../utils/responseHelper');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Group errors by field name for clean client-side consumption
    const formattedErrors = {};

    errors.array().forEach((error) => {
      const field = error.path;
      if (!formattedErrors[field]) {
        formattedErrors[field] = [];
      }
      // Avoid duplicate messages for the same field
      if (!formattedErrors[field].includes(error.msg)) {
        formattedErrors[field].push(error.msg);
      }
    });

    return sendError(
      res,
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.VALIDATION_FAILED,
      formattedErrors
    );
  }

  next();
};

module.exports = validateRequest;
