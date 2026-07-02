// ============================================================================
// Category Service — Business Logic Layer
// ============================================================================
// Contains ALL category business logic. Orchestrates:
//   - Repository    (database access)
//   - AppError      (business rule violations)
//
// Responsibilities:
//   ✅ Enforce business rules (unique name, delete protection)
//   ✅ Orchestrate pagination metadata
//   ✅ Throw AppError for expected failures
//
// NOT responsible for:
//   ✗ Accessing req/res objects       (→ controller layer)
//   ✗ Sending HTTP responses          (→ controller layer)
//   ✗ Executing SQL queries directly  (→ repository layer)
//   ✗ Validating request input        (→ validator layer)
// ============================================================================

const categoryRepository = require('../repositories/categoryRepository');
const AppError = require('../errors/AppError');
const { HTTP_STATUS, MESSAGES } = require('../constants');

/**
 * Retrieve all categories with optional filtering and pagination.
 *
 * When called without filters (current API spec), returns all categories
 * sorted by name ASC. Each category includes a product_count field.
 *
 * When called with page + limit, also returns pagination metadata.
 *
 * @param {object}  [filters={}]              - Optional filter/pagination options
 * @param {string}  [filters.search]          - Case-insensitive name search
 * @param {string}  [filters.sortBy='name']   - Column to sort by
 * @param {string}  [filters.sortOrder='ASC'] - Sort direction
 * @param {number}  [filters.page]            - Page number (1-indexed)
 * @param {number}  [filters.limit]           - Items per page
 * @returns {Promise<{ categories: Array, pagination?: object }>}
 *
 * @example
 *   // No filters (current API spec behavior)
 *   const { categories } = await getAllCategories();
 *
 *   // With pagination (future extensibility)
 *   const { categories, pagination } = await getAllCategories({ page: 1, limit: 10 });
 */
const getAllCategories = async (filters = {}) => {
  const categories = await categoryRepository.findAll(filters);

  // Build pagination metadata if page + limit are provided
  if (filters.page && filters.limit) {
    const totalItems = await categoryRepository.countAll(filters);

    const pagination = {
      current_page: parseInt(filters.page, 10),
      per_page: parseInt(filters.limit, 10),
      total_items: totalItems,
      total_pages: Math.ceil(totalItems / filters.limit),
    };

    return { categories, pagination };
  }

  // No pagination — return all categories
  return { categories };
};

/**
 * Retrieve a single category by ID.
 *
 * Includes product_count (active products only).
 * Throws 404 if the category does not exist.
 *
 * @param {number|string} id - Category ID
 * @returns {Promise<object>} Category with product_count
 *
 * @throws {AppError} 404 - Category not found
 */
const getCategoryById = async (id) => {
  const category = await categoryRepository.findById(id);

  if (!category) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.CATEGORY_NOT_FOUND);
  }

  return category;
};

/**
 * Create a new category.
 *
 * Business flow:
 *   1. Check name uniqueness (case-insensitive)
 *   2. If name taken → throw 409
 *   3. Insert category into database
 *   4. Return created category
 *
 * The DB has a unique index on LOWER(name) as a safety net,
 * but we check proactively for a user-friendly error message.
 *
 * @param {object} data             - Category data
 * @param {string} data.name        - Category name (must be unique)
 * @param {string} [data.description] - Optional description
 * @returns {Promise<object>}       - Created category
 *
 * @throws {AppError} 409 - Category name already exists
 */
const createCategory = async ({ name, description }) => {
  // Step 1: Check name uniqueness (case-insensitive)
  const existing = await categoryRepository.findByName(name);

  if (existing) {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.CATEGORY_NAME_EXISTS);
  }

  // Step 2: Create category
  const category = await categoryRepository.create({ name, description });

  return category;
};

/**
 * Update an existing category.
 *
 * Business flow:
 *   1. Check category exists
 *   2. If not found → throw 404
 *   3. Check name uniqueness excluding self (allows keeping own name)
 *   4. If name taken by another → throw 409
 *   5. Update category in database
 *   6. Return updated category
 *
 * @param {number|string} id        - Category ID to update
 * @param {object}        data      - Updated data
 * @param {string}        data.name - New category name
 * @param {string}        [data.description] - New description
 * @returns {Promise<object>}       - Updated category
 *
 * @throws {AppError} 404 - Category not found
 * @throws {AppError} 409 - Category name already exists (by another category)
 */
const updateCategory = async (id, { name, description }) => {
  // Step 1: Check existence
  const existing = await categoryRepository.findById(id);

  if (!existing) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.CATEGORY_NOT_FOUND);
  }

  // Step 2: Check name uniqueness excluding self
  const duplicate = await categoryRepository.findByNameExcludingId(name, id);

  if (duplicate) {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.CATEGORY_NAME_EXISTS);
  }

  // Step 3: Update
  const category = await categoryRepository.update(id, { name, description });

  return category;
};

/**
 * Delete a category (hard delete).
 *
 * Business flow:
 *   1. Check category exists
 *   2. If not found → throw 404
 *   3. Count ALL products (including soft-deleted) assigned to this category
 *   4. If any products exist → throw 409 with count in message
 *   5. Hard delete from database
 *   6. Return null (success)
 *
 * Per the approved API spec, a category cannot be deleted if ANY products
 * (including soft-deleted) are still assigned. The FK constraint
 * (ON DELETE RESTRICT) enforces this at the database level as a safety net.
 *
 * The error message includes the product count per the API spec:
 *   "Cannot delete category. X product(s) are still assigned to this category"
 *
 * @param {number|string} id - Category ID to delete
 * @returns {Promise<null>}  - null on success
 *
 * @throws {AppError} 404 - Category not found
 * @throws {AppError} 409 - Category has assigned products
 */
const deleteCategory = async (id) => {
  // Step 1: Check existence
  const existing = await categoryRepository.findById(id);

  if (!existing) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.CATEGORY_NOT_FOUND);
  }

  // Step 2: Check for assigned products (ALL, including soft-deleted)
  const productCount = await categoryRepository.countProducts(id);

  if (productCount > 0) {
    throw new AppError(
      HTTP_STATUS.CONFLICT,
      `Cannot delete category. ${productCount} product(s) are still assigned to this category`
    );
  }

  // Step 3: Hard delete
  await categoryRepository.deleteById(id);

  return null;
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
