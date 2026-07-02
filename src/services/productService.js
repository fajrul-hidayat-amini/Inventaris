// ============================================================================
// Product Service — Business Logic Layer
// ============================================================================
// Contains ALL product business logic. Orchestrates:
//   - productRepository  (database access)
//   - categoryRepository (category existence validation)
//   - AppError           (business rule violations)
//
// Key business rules:
//   • SKU must be globally unique (includes soft-deleted products)
//   • Product name must be unique within same category (active only)
//   • Category must exist before create/update
//   • Soft-deleted products are invisible (404 on direct access)
//   • Pagination is always included in list responses
//
// Responsibilities:
//   ✅ Enforce business rules
//   ✅ Orchestrate pagination
//   ✅ Throw AppError for expected failures
//
// NOT responsible for:
//   ✗ Accessing req/res objects       (→ controller layer)
//   ✗ Sending HTTP responses          (→ controller layer)
//   ✗ Executing SQL queries directly  (→ repository layer)
//   ✗ Validating request input        (→ validator layer)
// ============================================================================

const productRepository = require('../repositories/productRepository');
const categoryRepository = require('../repositories/categoryRepository');
const AppError = require('../errors/AppError');
const { HTTP_STATUS, MESSAGES } = require('../constants');

/**
 * Retrieve products with search, filter, sort, and pagination.
 *
 * Always returns pagination metadata (even for empty results).
 * Default: page=1, limit=10, sortBy=created_at, sortOrder=DESC.
 *
 * Per API spec:
 *   - If category_id is provided but doesn't exist → empty result (not 404)
 *   - Search matches name OR SKU, case-insensitive
 *   - Only active products (deleted_at IS NULL)
 *
 * @param {object}  [filters={}]                  - Filter/pagination options
 * @param {string}  [filters.search]              - Search on name or SKU
 * @param {number}  [filters.category_id]         - Filter by category
 * @param {string}  [filters.sortBy='created_at'] - Sort column
 * @param {string}  [filters.sortOrder='DESC']    - Sort direction
 * @param {number}  [filters.page=1]              - Page number
 * @param {number}  [filters.limit=10]            - Items per page
 * @returns {Promise<{ products: Array, pagination: object }>}
 */
const getAllProducts = async (filters = {}) => {
  const page = parseInt(filters.page, 10) || 1;
  const limit = parseInt(filters.limit, 10) || 10;

  const normalizedFilters = {
    ...filters,
    page,
    limit,
  };

  // Execute data query and count query in parallel for performance
  const [products, totalItems] = await Promise.all([
    productRepository.findAll(normalizedFilters),
    productRepository.countAll(normalizedFilters),
  ]);

  const pagination = {
    current_page: page,
    per_page: limit,
    total_items: totalItems,
    total_pages: Math.ceil(totalItems / limit),
  };

  return { products, pagination };
};

/**
 * Retrieve a single product by ID.
 *
 * Soft-deleted products are treated as non-existent (404).
 *
 * @param {number|string} id - Product ID
 * @returns {Promise<object>} Product with category_name
 *
 * @throws {AppError} 404 - Product not found (or soft-deleted)
 */
const getProductById = async (id) => {
  const product = await productRepository.findById(id);

  if (!product) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.PRODUCT_NOT_FOUND);
  }

  return product;
};

/**
 * Create a new product.
 *
 * Business flow:
 *   1. Verify category exists
 *   2. Check SKU global uniqueness
 *   3. Check name uniqueness within category (active only)
 *   4. Insert product
 *   5. Return created product with category_name
 *
 * @param {object} data               - Product data
 * @param {number} data.category_id   - Must reference existing category
 * @param {string} data.name          - Unique within category (active)
 * @param {string} data.sku           - Globally unique (all products)
 * @param {string} [data.description] - Optional
 * @param {number} data.price         - Must be > 0
 * @param {number} data.quantity      - Must be >= 0
 * @returns {Promise<object>}         - Created product
 *
 * @throws {AppError} 404 - Category not found
 * @throws {AppError} 409 - SKU already exists
 * @throws {AppError} 409 - Product name already exists in this category
 */
const createProduct = async ({ category_id, name, sku, description, price, quantity }) => {
  // Step 1: Verify category exists
  const category = await categoryRepository.findById(category_id);

  if (!category) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.CATEGORY_NOT_FOUND);
  }

  // Step 2: Check SKU global uniqueness
  const existingSku = await productRepository.findBySku(sku);

  if (existingSku) {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.SKU_ALREADY_EXISTS);
  }

  // Step 3: Check name uniqueness within category (active products only)
  const existingName = await productRepository.findByNameInCategory(name, category_id);

  if (existingName) {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.PRODUCT_NAME_EXISTS);
  }

  // Step 4: Create product
  const product = await productRepository.create({
    category_id,
    name,
    sku,
    description,
    price,
    quantity,
  });

  return product;
};

/**
 * Update an existing product.
 *
 * Business flow:
 *   1. Check product exists and is active
 *   2. Verify category exists
 *   3. Check SKU uniqueness (excluding self)
 *   4. Check name uniqueness within target category (excluding self)
 *   5. Update product
 *   6. Return updated product with category_name
 *
 * @param {number|string} id          - Product ID
 * @param {object}        data        - Updated product data
 * @param {number}        data.category_id
 * @param {string}        data.name
 * @param {string}        data.sku
 * @param {string}        [data.description]
 * @param {number}        data.price
 * @param {number}        data.quantity
 * @returns {Promise<object>}         - Updated product
 *
 * @throws {AppError} 404 - Product not found or soft-deleted
 * @throws {AppError} 404 - Category not found
 * @throws {AppError} 409 - SKU already exists (by another product)
 * @throws {AppError} 409 - Product name already exists in this category
 */
const updateProduct = async (id, { category_id, name, sku, description, price, quantity }) => {
  // Step 1: Check product exists and is active
  const existing = await productRepository.findById(id);

  if (!existing) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.PRODUCT_NOT_FOUND);
  }

  // Step 2: Verify category exists
  const category = await categoryRepository.findById(category_id);

  if (!category) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.CATEGORY_NOT_FOUND);
  }

  // Step 3: Check SKU uniqueness excluding self
  const duplicateSku = await productRepository.findBySkuExcludingId(sku, id);

  if (duplicateSku) {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.SKU_ALREADY_EXISTS);
  }

  // Step 4: Check name uniqueness within target category excluding self
  const duplicateName = await productRepository.findByNameInCategoryExcludingId(
    name,
    category_id,
    id
  );

  if (duplicateName) {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.PRODUCT_NAME_EXISTS);
  }

  // Step 5: Update
  const product = await productRepository.update(id, {
    category_id,
    name,
    sku,
    description,
    price,
    quantity,
  });

  return product;
};

/**
 * Soft-delete a product.
 *
 * Sets deleted_at to NOW(). The product remains in the database
 * but is excluded from all listing and retrieval endpoints.
 *
 * The SKU remains reserved — a new product cannot reuse it.
 *
 * Already soft-deleted products return 404 (invisible to the client).
 *
 * @param {number|string} id - Product ID
 * @returns {Promise<null>}  - null on success
 *
 * @throws {AppError} 404 - Product not found or already deleted
 */
const deleteProduct = async (id) => {
  // Attempt soft-delete (only affects active products)
  const deleted = await productRepository.softDelete(id);

  if (!deleted) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.PRODUCT_NOT_FOUND);
  }

  return null;
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
