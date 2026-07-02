// ============================================================================
// Category Routes
// ============================================================================
// Defines route-to-middleware-to-controller wiring for all category endpoints.
// Every route requires authentication. The middleware chain follows:
//
//   authenticate → [validator] → [validateRequest] → controller
//
// Route definitions only — no business logic, no SQL, no validation rules.
//
// Mounted at: /api/v1/categories (via routes/index.js)
// ============================================================================

const { Router } = require('express');
const categoryController = require('../controllers/categoryController');
const {
  categoryIdValidator,
  createCategoryValidator,
  updateCategoryValidator,
} = require('../validators/categoryValidator');
const validateRequest = require('../middlewares/validateRequest');
const authenticate = require('../middlewares/authMiddleware');

const router = Router();

// ── List & Create ────────────────────────────────────────────────────────────

/**
 * GET /api/v1/categories
 *
 * Retrieve all categories with product count.
 * Flow: authenticate → categoryController.getAll
 */
router.get(
  '/',
  authenticate,
  categoryController.getAll
);

/**
 * POST /api/v1/categories
 *
 * Create a new product category.
 * Flow: authenticate → createCategoryValidator → validateRequest → categoryController.create
 */
router.post(
  '/',
  authenticate,
  createCategoryValidator,
  validateRequest,
  categoryController.create
);

// ── Single Resource ──────────────────────────────────────────────────────────

/**
 * GET /api/v1/categories/:id
 *
 * Retrieve a single category by ID.
 * Flow: authenticate → categoryIdValidator → validateRequest → categoryController.getById
 */
router.get(
  '/:id',
  authenticate,
  categoryIdValidator,
  validateRequest,
  categoryController.getById
);

/**
 * PUT /api/v1/categories/:id
 *
 * Update an existing category.
 * Flow: authenticate → updateCategoryValidator → validateRequest → categoryController.update
 */
router.put(
  '/:id',
  authenticate,
  updateCategoryValidator,
  validateRequest,
  categoryController.update
);

/**
 * DELETE /api/v1/categories/:id
 *
 * Delete a category (hard delete). Blocked if products are assigned.
 * Flow: authenticate → categoryIdValidator → validateRequest → categoryController.remove
 */
router.delete(
  '/:id',
  authenticate,
  categoryIdValidator,
  validateRequest,
  categoryController.remove
);

module.exports = router;
