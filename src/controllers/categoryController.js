// ============================================================================
// Category Controller — Presentation Layer
// ============================================================================
// Thin controller that connects HTTP requests to the category service.
// Each method follows the same pattern established by authController:
//   1. Extract data from the request (body, params, query)
//   2. Call the appropriate service method
//   3. Send a standardized JSON response
//   4. Forward unexpected errors to the global error handler via next()
//
// Responsibilities:
//   ✅ Receive HTTP requests
//   ✅ Delegate to categoryService
//   ✅ Send responses using responseHelper
//   ✅ Forward errors via next(error)
//
// NOT responsible for:
//   ✗ Validating input fields    (→ validator layer)
//   ✗ Business logic             (→ service layer)
//   ✗ Database queries            (→ repository layer)
// ============================================================================

const categoryService = require('../services/categoryService');
const { sendSuccess } = require('../utils/responseHelper');
const { HTTP_STATUS, MESSAGES } = require('../constants');

/**
 * GET /api/v1/categories
 *
 * Retrieve all categories. Each category includes a product_count
 * field showing the number of active (non-deleted) products.
 *
 * Returns an empty array (not an error) if no categories exist.
 *
 * @param {object}   req  - Express request
 * @param {object}   res  - Express response
 * @param {Function} next - Express next middleware
 */
const getAll = async (req, res, next) => {
  try {
    const { categories } = await categoryService.getAllCategories();

    return sendSuccess(res, HTTP_STATUS.OK, MESSAGES.CATEGORIES_RETRIEVED, categories);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/categories/:id
 *
 * Retrieve a single category by its primary key.
 * Includes product_count (active products only).
 * Returns 404 if the category does not exist.
 *
 * @param {object}   req  - Express request (req.params.id)
 * @param {object}   res  - Express response
 * @param {Function} next - Express next middleware
 */
const getById = async (req, res, next) => {
  try {
    const category = await categoryService.getCategoryById(req.params.id);

    return sendSuccess(res, HTTP_STATUS.OK, MESSAGES.CATEGORY_RETRIEVED, category);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/categories
 *
 * Create a new product category.
 * Request body is validated by categoryValidator before reaching this method.
 * Business rules (duplicate name) are handled by categoryService.
 *
 * @param {object}   req  - Express request (req.body: { name, description? })
 * @param {object}   res  - Express response
 * @param {Function} next - Express next middleware
 */
const create = async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.body);

    return sendSuccess(res, HTTP_STATUS.CREATED, MESSAGES.CATEGORY_CREATED, category);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/categories/:id
 *
 * Update an existing category.
 * The service checks existence and name uniqueness (excluding self).
 * Returns 404 if not found, 409 if name is taken by another category.
 *
 * @param {object}   req  - Express request (req.params.id, req.body: { name, description? })
 * @param {object}   res  - Express response
 * @param {Function} next - Express next middleware
 */
const update = async (req, res, next) => {
  try {
    const category = await categoryService.updateCategory(req.params.id, req.body);

    return sendSuccess(res, HTTP_STATUS.OK, MESSAGES.CATEGORY_UPDATED, category);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/categories/:id
 *
 * Delete a category (hard delete).
 * The service checks existence and verifies no products are assigned.
 * Returns 404 if not found, 409 if products still belong to the category.
 *
 * Named "remove" instead of "delete" to avoid conflict with JavaScript's
 * reserved word.
 *
 * @param {object}   req  - Express request (req.params.id)
 * @param {object}   res  - Express response
 * @param {Function} next - Express next middleware
 */
const remove = async (req, res, next) => {
  try {
    await categoryService.deleteCategory(req.params.id);

    return sendSuccess(res, HTTP_STATUS.OK, MESSAGES.CATEGORY_DELETED, null);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
