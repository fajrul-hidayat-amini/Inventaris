// ============================================================================
// Product Repository — Data Access Layer
// ============================================================================
// Handles all PostgreSQL queries related to products.
//
// Key design decisions:
//   • All listing/retrieval queries filter by deleted_at IS NULL (active only)
//   • category_name is JOINed from categories for display convenience
//   • Search matches against both name AND sku (case-insensitive)
//   • SKU uniqueness is global (includes soft-deleted products)
//   • Name uniqueness is per-category, active-only (partial unique index)
//
// Responsibilities:
//   ✅ Execute parameterized SQL queries
//   ✅ Return plain JavaScript objects (or null)
//   ✅ Support filtering, sorting, search, and pagination
//   ✅ Propagate database errors to the caller
//
// NOT responsible for:
//   ✗ Business rule enforcement  (→ service layer)
//   ✗ Input validation           (→ validator layer)
//   ✗ HTTP responses             (→ controller layer)
// ============================================================================

const { query } = require('../config/database');

// ── Shared SQL Fragments ─────────────────────────────────────────────────────

/**
 * Base SELECT with category JOIN.
 * Every product query returns category_name for client convenience.
 * Only active products (deleted_at IS NULL) are included.
 */
const BASE_SELECT = `
  SELECT
    products.id,
    products.category_id,
    categories.name AS category_name,
    products.name,
    products.sku,
    products.description,
    products.price,
    products.quantity,
    products.created_at,
    products.updated_at
  FROM products
  INNER JOIN categories ON products.category_id = categories.id
`;

/**
 * Whitelist of columns allowed in ORDER BY clauses.
 * Prevents SQL injection by rejecting any column not in this list.
 */
const ALLOWED_SORT_COLUMNS = ['name', 'price', 'quantity', 'created_at'];

// ── Internal Helpers ─────────────────────────────────────────────────────────

/**
 * Build WHERE clause and parameter array from a filters object.
 * Reused by findAll() and countAll() to keep filter logic DRY.
 *
 * Always includes deleted_at IS NULL to exclude soft-deleted products.
 *
 * @param {object} filters              - Filter options
 * @param {string} [filters.search]     - Case-insensitive search on name or SKU
 * @param {number} [filters.category_id] - Filter by category ID
 * @param {number} [startIndex=1]       - Starting $N parameter index
 * @returns {{ whereClause: string, params: Array, nextIndex: number }}
 */
function buildWhereClause(filters, startIndex = 1) {
  const conditions = ['products.deleted_at IS NULL'];
  const params = [];
  let idx = startIndex;

  if (filters.search) {
    conditions.push(
      `(LOWER(products.name) LIKE $${idx} OR LOWER(products.sku) LIKE $${idx})`
    );
    params.push(`%${filters.search.toLowerCase()}%`);
    idx++;
  }

  if (filters.category_id) {
    conditions.push(`products.category_id = $${idx}`);
    params.push(filters.category_id);
    idx++;
  }

  return {
    whereClause: `WHERE ${conditions.join(' AND ')}`,
    params,
    nextIndex: idx,
  };
}

// ── Repository Methods ───────────────────────────────────────────────────────

/**
 * Retrieve products with filtering, sorting, search, and pagination.
 *
 * Always excludes soft-deleted products. Supports:
 *   - Case-insensitive search on name OR SKU
 *   - Category filtering
 *   - Configurable sort column and direction
 *   - Pagination with LIMIT/OFFSET
 *
 * @param {object}  [filters={}]                  - Filter/pagination options
 * @param {string}  [filters.search]              - Search on name or SKU
 * @param {number}  [filters.category_id]         - Filter by category
 * @param {string}  [filters.sortBy='created_at'] - Sort column
 * @param {string}  [filters.sortOrder='DESC']    - 'ASC' or 'DESC'
 * @param {number}  [filters.page=1]              - Page number (1-indexed)
 * @param {number}  [filters.limit=10]            - Items per page
 * @returns {Promise<Array<object>>}              - Array of product objects
 */
const findAll = async (filters = {}) => {
  const {
    sortBy = 'created_at',
    sortOrder = 'DESC',
    page = 1,
    limit = 10,
  } = filters;

  const { whereClause, params, nextIndex } = buildWhereClause(filters);

  // Sanitize sort parameters against whitelist
  const column = ALLOWED_SORT_COLUMNS.includes(sortBy) ? sortBy : 'created_at';
  const direction = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  const offset = (page - 1) * limit;

  const sql = `
    ${BASE_SELECT}
    ${whereClause}
    ORDER BY products.${column} ${direction}
    LIMIT $${nextIndex} OFFSET $${nextIndex + 1}
  `;

  params.push(limit, offset);

  const result = await query(sql, params);
  return result.rows;
};

/**
 * Count total active products matching the given filters.
 * Used by the service layer to build pagination metadata.
 *
 * @param {object} [filters={}] - Same filter object as findAll
 * @returns {Promise<number>}   - Total count of matching active products
 */
const countAll = async (filters = {}) => {
  const { whereClause, params } = buildWhereClause(filters);

  const sql = `
    SELECT COUNT(*)::INTEGER AS total
    FROM products
    ${whereClause}
  `;

  const result = await query(sql, params);
  return result.rows[0].total;
};

/**
 * Find a single active product by its primary key.
 * Includes category_name via JOIN. Excludes soft-deleted products.
 *
 * @param {number|string} id - Product ID
 * @returns {Promise<object|null>} Product with category_name, or null
 */
const findById = async (id) => {
  const sql = `
    ${BASE_SELECT}
    WHERE products.id = $1
      AND products.deleted_at IS NULL
  `;

  const result = await query(sql, [id]);
  return result.rows[0] || null;
};

/**
 * Find a product by SKU (global uniqueness check).
 * Searches ALL products including soft-deleted, because SKU uniqueness
 * is global per the database constraint (uq_products_sku).
 *
 * @param {string} sku - SKU to search for
 * @returns {Promise<object|null>} Matching product (id + sku), or null
 */
const findBySku = async (sku) => {
  const sql = `
    SELECT id, sku
    FROM products
    WHERE LOWER(sku) = LOWER($1)
  `;

  const result = await query(sql, [sku]);
  return result.rows[0] || null;
};

/**
 * Find a product by SKU, excluding a specific product ID.
 * Used during UPDATE to allow a product to keep its own SKU.
 *
 * @param {string}        sku - SKU to search for
 * @param {number|string} id  - Product ID to exclude
 * @returns {Promise<object|null>} Matching product, or null
 */
const findBySkuExcludingId = async (sku, id) => {
  const sql = `
    SELECT id, sku
    FROM products
    WHERE LOWER(sku) = LOWER($1)
      AND id != $2
  `;

  const result = await query(sql, [sku, id]);
  return result.rows[0] || null;
};

/**
 * Find an active product by name within a specific category.
 * Used for name-per-category uniqueness check during CREATE.
 *
 * Only checks active products (deleted_at IS NULL) because the
 * partial unique index allows reusing names of soft-deleted products.
 *
 * @param {string}        name       - Product name
 * @param {number|string} categoryId - Category ID
 * @returns {Promise<object|null>} Matching product, or null
 */
const findByNameInCategory = async (name, categoryId) => {
  const sql = `
    SELECT id, name
    FROM products
    WHERE LOWER(name) = LOWER($1)
      AND category_id = $2
      AND deleted_at IS NULL
  `;

  const result = await query(sql, [name, categoryId]);
  return result.rows[0] || null;
};

/**
 * Find an active product by name within a category, excluding a specific ID.
 * Used during UPDATE to allow a product to keep its own name.
 *
 * @param {string}        name       - Product name
 * @param {number|string} categoryId - Category ID
 * @param {number|string} id         - Product ID to exclude
 * @returns {Promise<object|null>} Matching product, or null
 */
const findByNameInCategoryExcludingId = async (name, categoryId, id) => {
  const sql = `
    SELECT id, name
    FROM products
    WHERE LOWER(name) = LOWER($1)
      AND category_id = $2
      AND id != $3
      AND deleted_at IS NULL
  `;

  const result = await query(sql, [name, categoryId, id]);
  return result.rows[0] || null;
};

/**
 * Insert a new product into the database.
 *
 * Returns the created product WITH category_name (via a subsequent
 * JOIN in the RETURNING-based subquery approach, or a simple re-fetch).
 *
 * We INSERT then re-SELECT with the category JOIN to include category_name
 * in the response, as required by the API spec.
 *
 * @param {object} data               - Product data
 * @param {number} data.category_id   - FK to categories table
 * @param {string} data.name          - Product name
 * @param {string} data.sku           - Stock Keeping Unit
 * @param {string} [data.description] - Optional description
 * @param {number} data.price         - Price (> 0)
 * @param {number} data.quantity      - Stock quantity (>= 0)
 * @returns {Promise<object>}         - Created product with category_name
 */
const create = async ({ category_id, name, sku, description, price, quantity }) => {
  const insertSql = `
    INSERT INTO products (category_id, name, sku, description, price, quantity)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id
  `;

  const insertResult = await query(insertSql, [
    category_id,
    name,
    sku,
    description ?? null,
    price,
    quantity,
  ]);

  // Re-fetch with category JOIN to include category_name in the response
  return findById(insertResult.rows[0].id);
};

/**
 * Update an existing active product.
 *
 * The `updated_at` timestamp is automatically refreshed by the
 * PostgreSQL trigger (fn_set_updated_at).
 *
 * Returns the updated product with category_name via re-fetch.
 * Returns null if the product doesn't exist or is soft-deleted.
 *
 * @param {number|string} id          - Product ID
 * @param {object}        data        - Updated product data
 * @param {number}        data.category_id
 * @param {string}        data.name
 * @param {string}        data.sku
 * @param {string}        [data.description]
 * @param {number}        data.price
 * @param {number}        data.quantity
 * @returns {Promise<object|null>}    - Updated product, or null
 */
const update = async (id, { category_id, name, sku, description, price, quantity }) => {
  const sql = `
    UPDATE products
    SET category_id = $2,
        name = $3,
        sku = $4,
        description = $5,
        price = $6,
        quantity = $7
    WHERE id = $1
      AND deleted_at IS NULL
    RETURNING id
  `;

  const result = await query(sql, [
    id,
    category_id,
    name,
    sku,
    description ?? null,
    price,
    quantity,
  ]);

  if (!result.rows[0]) return null;

  // Re-fetch with category JOIN to include category_name
  return findById(id);
};

/**
 * Soft-delete a product by setting deleted_at to NOW().
 *
 * Only deletes active products (deleted_at IS NULL).
 * Returns the deleted product ID, or null if not found / already deleted.
 *
 * @param {number|string} id - Product ID
 * @returns {Promise<object|null>} - `{ id }` or null
 */
const softDelete = async (id) => {
  const sql = `
    UPDATE products
    SET deleted_at = NOW()
    WHERE id = $1
      AND deleted_at IS NULL
    RETURNING id
  `;

  const result = await query(sql, [id]);
  return result.rows[0] || null;
};

module.exports = {
  findAll,
  countAll,
  findById,
  findBySku,
  findBySkuExcludingId,
  findByNameInCategory,
  findByNameInCategoryExcludingId,
  create,
  update,
  softDelete,
};
