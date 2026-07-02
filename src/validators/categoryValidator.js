// ============================================================================
// Category Validator — Request Validation Layer
// ============================================================================
// Defines express-validator rule chains for category endpoints.
// Each validator is an array of validation chains that run BEFORE the
// controller, ensuring only well-formed requests reach the service layer.
//
// Responsibilities:
//   ✅ Validate request body format and field constraints
//   ✅ Validate path parameters (ID)
//   ✅ Sanitize input (trim whitespace)
//   ✅ Provide clear, user-friendly error messages
//
// NOT responsible for:
//   ✗ Checking if category name exists in database  (→ service layer)
//   ✗ Checking if category has products             (→ service layer)
//   ✗ Business rule enforcement                     (→ service layer)
//
// Usage in routes:
//   const { createCategoryValidator } = require('../validators/categoryValidator');
//   const validateRequest = require('../middlewares/validateRequest');
//   router.post('/', authenticate, createCategoryValidator, validateRequest, controller.create);
// ============================================================================

const { body, param } = require('express-validator');

// ── Reusable Validation Chains ───────────────────────────────────────────────
// Shared rule helpers prevent duplicated validation logic between create,
// update, and ID-only validators.

/**
 * Path parameter `id` validation chain.
 * Reused by categoryIdValidator and updateCategoryValidator.
 *
 * Rules:
 *   - Must be present in the URL
 *   - Must be a positive integer (> 0)
 */
const idParamRules = () =>
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer')
    .toInt();

/**
 * Body field `name` validation chain.
 * Reused by createCategoryValidator and updateCategoryValidator.
 *
 * Rules:
 *   - Required (not empty after trimming)
 *   - Trimmed of leading/trailing whitespace
 *   - Minimum 2 characters
 *   - Maximum 100 characters
 */
const nameRules = () =>
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters')
    .isLength({ max: 100 })
    .withMessage('Name must not exceed 100 characters');

/**
 * Body field `description` validation chain.
 * Reused by createCategoryValidator and updateCategoryValidator.
 *
 * Rules:
 *   - Optional (field may be absent or empty)
 *   - Trimmed of leading/trailing whitespace
 *   - Maximum 500 characters
 */
const descriptionRules = () =>
  body('description')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters');

// ── Validators ───────────────────────────────────────────────────────────────

/**
 * Validation rules for GET /api/v1/categories/:id and DELETE /api/v1/categories/:id
 *
 * Validates only the path parameter `id`.
 * No request body validation needed.
 */
const categoryIdValidator = [
  idParamRules(),
];

/**
 * Validation rules for POST /api/v1/categories
 *
 * Validates:
 *   - name:        required, trimmed, 2–100 characters
 *   - description: optional, trimmed, max 500 characters
 *
 * These rules check FORMAT only. Business rules (e.g., "name already exists")
 * are enforced by the service layer.
 */
const createCategoryValidator = [
  nameRules(),
  descriptionRules(),
];

/**
 * Validation rules for PUT /api/v1/categories/:id
 *
 * Validates both the path parameter and request body:
 *   - id:          positive integer (path param)
 *   - name:        required, trimmed, 2–100 characters
 *   - description: optional, trimmed, max 500 characters
 */
const updateCategoryValidator = [
  idParamRules(),
  nameRules(),
  descriptionRules(),
];

module.exports = {
  categoryIdValidator,
  createCategoryValidator,
  updateCategoryValidator,
};
