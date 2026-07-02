// ============================================================================
// Product Controller — Presentation Layer
// ============================================================================
// Thin controller that connects HTTP requests to the product service.
// Each method follows the same pattern established by authController
// and categoryController:
//   1. Extract data from the request (body, params, query)
//   2. Call the appropriate service method
//   3. Send a standardized JSON response
//   4. Forward unexpected errors to the global error handler via next()
//
// Responsibilities:
//   ✅ Receive HTTP requests
//   ✅ Delegate to productService
//   ✅ Send responses using responseHelper
//   ✅ Forward errors via next(error)
//
// NOT responsible for:
//   ✗ Validating input fields    (→ validator layer)
//   ✗ Business logic             (→ service layer)
//   ✗ Database queries            (→ repository layer)
// ============================================================================

const productService = require('../services/productService');
const { sendSuccess } = require('../utils/responseHelper');
const { HTTP_STATUS, MESSAGES } = require('../constants');

/**
 * GET /api/v1/products
 *
 * Retrieve products with optional search, filter, sort, and pagination.
 * Query parameters are extracted and forwarded as a filters object.
 *
 * Defaults (applied by the service if not provided):
 *   page=1, limit=10, sortBy=created_at, sortOrder=DESC
 *
 * Returns an empty array with pagination (not an error) if no products match.
 *
 * @param {object}   req  - Express request (req.query: search, category_id, sort, order, page, limit)
 * @param {object}   res  - Express response
 * @param {Function} next - Express next middleware
 */
const getAll = async (req, res, next) => {
  try {
    const filters = {
      search: req.query.search,
      category_id: req.query.category_id,
      sortBy: req.query.sort,
      sortOrder: req.query.order,
      page: req.query.page,
      limit: req.query.limit,
    };

    const { products, pagination } = await productService.getAllProducts(filters);

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      MESSAGES.PRODUCTS_RETRIEVED,
      products,
      pagination
    );
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/products/:id
 *
 * Retrieve a single product by its primary key.
 * Includes category_name via JOIN. Soft-deleted products return 404.
 *
 * @param {object}   req  - Express request (req.params.id)
 * @param {object}   res  - Express response
 * @param {Function} next - Express next middleware
 */
const getById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);

    return sendSuccess(res, HTTP_STATUS.OK, MESSAGES.PRODUCT_RETRIEVED, product);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/products
 *
 * Create a new product.
 * Request body is validated by productValidator before reaching this method.
 * Business rules (SKU uniqueness, category existence, name uniqueness)
 * are handled by productService.
 *
 * @param {object}   req  - Express request (req.body)
 * @param {object}   res  - Express response
 * @param {Function} next - Express next middleware
 */
const create = async (req, res, next) => {
  try {
    const product = await productService.createProduct(req.body);

    return sendSuccess(res, HTTP_STATUS.CREATED, MESSAGES.PRODUCT_CREATED, product);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/products/:id
 *
 * Update an existing product.
 * The service checks existence, category validity, SKU uniqueness,
 * and name uniqueness (all excluding self where applicable).
 *
 * @param {object}   req  - Express request (req.params.id, req.body)
 * @param {object}   res  - Express response
 * @param {Function} next - Express next middleware
 */
const update = async (req, res, next) => {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);

    return sendSuccess(res, HTTP_STATUS.OK, MESSAGES.PRODUCT_UPDATED, product);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/products/:id
 *
 * Soft-delete a product by setting deleted_at to NOW().
 * The product remains in the database but is excluded from all queries.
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
    await productService.deleteProduct(req.params.id);

    return sendSuccess(res, HTTP_STATUS.OK, MESSAGES.PRODUCT_DELETED, null);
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
