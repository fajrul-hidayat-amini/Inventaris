// ============================================================================
// Product Routes
// ============================================================================
// Defines route-to-middleware-to-controller wiring for all product endpoints.
// Every route requires authentication. The middleware chain follows:
//
//   authenticate → [validator] → [validateRequest] → controller
//
// Route definitions only — no business logic, no SQL, no validation rules.
//
// Mounted at: /api/v1/products (via routes/index.js)
// ============================================================================

const { Router } = require('express');
const productController = require('../controllers/productController');
const {
  productIdValidator,
  listProductsValidator,
  createProductValidator,
  updateProductValidator,
} = require('../validators/productValidator');
const validateRequest = require('../middlewares/validateRequest');
const authenticate = require('../middlewares/authMiddleware');

const router = Router();

// ── List & Create ────────────────────────────────────────────────────────────

/**
 * GET /api/v1/products
 *
 * Retrieve products with optional search, filter, sort, and pagination.
 * Flow: authenticate → listProductsValidator → validateRequest → productController.getAll
 */
router.get(
  '/',
  authenticate,
  listProductsValidator,
  validateRequest,
  productController.getAll
);

/**
 * POST /api/v1/products
 *
 * Create a new product.
 * Flow: authenticate → createProductValidator → validateRequest → productController.create
 */
router.post(
  '/',
  authenticate,
  createProductValidator,
  validateRequest,
  productController.create
);

// ── Single Resource ──────────────────────────────────────────────────────────

/**
 * GET /api/v1/products/:id
 *
 * Retrieve a single product by ID.
 * Flow: authenticate → productIdValidator → validateRequest → productController.getById
 */
router.get(
  '/:id',
  authenticate,
  productIdValidator,
  validateRequest,
  productController.getById
);

/**
 * PUT /api/v1/products/:id
 *
 * Update an existing product.
 * Flow: authenticate → updateProductValidator → validateRequest → productController.update
 */
router.put(
  '/:id',
  authenticate,
  updateProductValidator,
  validateRequest,
  productController.update
);

/**
 * DELETE /api/v1/products/:id
 *
 * Soft-delete a product. Sets deleted_at to NOW().
 * Flow: authenticate → productIdValidator → validateRequest → productController.remove
 */
router.delete(
  '/:id',
  authenticate,
  productIdValidator,
  validateRequest,
  productController.remove
);

module.exports = router;
