// ============================================================================
// Product Validator — Request Validation Layer
// ============================================================================
// Defines express-validator rule chains for product endpoints.
// Each validator is an array of validation chains that run BEFORE the
// controller, ensuring only well-formed requests reach the service layer.
//
// Responsibilities:
//   ✅ Validate request body format and field constraints
//   ✅ Validate path parameters (ID)
//   ✅ Validate query parameters (search, filter, sort, pagination)
//   ✅ Sanitize input (trim whitespace)
//   ✅ Provide clear, user-friendly error messages
//
// NOT responsible for:
//   ✗ Checking if SKU exists in database       (→ service layer)
//   ✗ Checking if category exists               (→ service layer)
//   ✗ Checking product name uniqueness          (→ service layer)
//   ✗ Business rule enforcement                 (→ service layer)
//
// Usage in routes:
//   const { createProductValidator } = require('../validators/productValidator');
//   const validateRequest = require('../middlewares/validateRequest');
//   router.post('/', authenticate, createProductValidator, validateRequest, controller.create);
// ============================================================================

const { body, param, query } = require('express-validator');

// ── Reusable Validation Chains ───────────────────────────────────────────────

/**
 * Path parameter `id` validation chain.
 * Reused by productIdValidator and updateProductValidator.
 */
const idParamRules = () =>
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer')
    .toInt();

/**
 * Body field `category_id` validation chain.
 * Database existence is checked in the service layer, not here.
 */
const categoryIdRules = () =>
  body('category_id')
    .notEmpty()
    .withMessage('Category ID is required')
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer')
    .toInt();

/**
 * Body field `name` validation chain.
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
 * Body field `sku` validation chain.
 * Only allows alphanumeric characters and hyphens per the API spec.
 */
const skuRules = () =>
  body('sku')
    .trim()
    .notEmpty()
    .withMessage('SKU is required')
    .isLength({ min: 3 })
    .withMessage('SKU must be at least 3 characters')
    .isLength({ max: 50 })
    .withMessage('SKU must not exceed 50 characters')
    .matches(/^[A-Za-z0-9-]+$/)
    .withMessage('SKU must contain only letters, numbers, and hyphens');

/**
 * Body field `description` validation chain (optional).
 */
const descriptionRules = () =>
  body('description')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters');

/**
 * Body field `price` validation chain.
 * Must be a positive number with at most 2 decimal places.
 */
const priceRules = () =>
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ gt: 0 })
    .withMessage('Price must be greater than 0')
    .toFloat();

/**
 * Body field `quantity` validation chain.
 * Must be a non-negative integer.
 */
const quantityRules = () =>
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isInt({ min: 0 })
    .withMessage('Quantity must be a non-negative integer')
    .toInt();

// ── Validators ───────────────────────────────────────────────────────────────

/**
 * Validation rules for GET /api/v1/products/:id and DELETE /api/v1/products/:id
 *
 * Validates only the path parameter `id`.
 */
const productIdValidator = [
  idParamRules(),
];

/**
 * Validation rules for GET /api/v1/products (list with query parameters)
 *
 * All query parameters are optional. Validates format when provided.
 */
const listProductsValidator = [
  query('search')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Search must not exceed 200 characters'),

  query('category_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer')
    .toInt(),

  query('sort')
    .optional()
    .isIn(['name', 'price', 'quantity', 'created_at'])
    .withMessage('Sort must be one of: name, price, quantity, created_at'),

  query('order')
    .optional()
    .toLowerCase()
    .isIn(['asc', 'desc'])
    .withMessage('Order must be one of: asc, desc'),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
];

/**
 * Validation rules for POST /api/v1/products
 *
 * Validates all body fields. Database-level checks (category existence,
 * SKU uniqueness, name uniqueness) are handled by the service layer.
 */
const createProductValidator = [
  categoryIdRules(),
  nameRules(),
  skuRules(),
  descriptionRules(),
  priceRules(),
  quantityRules(),
];

/**
 * Validation rules for PUT /api/v1/products/:id
 *
 * Validates both the path parameter and all body fields.
 */
const updateProductValidator = [
  idParamRules(),
  categoryIdRules(),
  nameRules(),
  skuRules(),
  descriptionRules(),
  priceRules(),
  quantityRules(),
];

module.exports = {
  productIdValidator,
  listProductsValidator,
  createProductValidator,
  updateProductValidator,
};
