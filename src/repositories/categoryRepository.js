// ============================================================================
// Category Repository — Data Access Layer
// ============================================================================
// Handles all PostgreSQL queries related to categories.
//
// Responsibilities:
//   ✅ Execute parameterized SQL queries
//   ✅ Return plain JavaScript objects (or null)
//   ✅ Support optional filtering, sorting, and pagination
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
 * Correlated subquery that counts ACTIVE products for a category.
 * Used in findAll() and findById() to include product_count in the response.
 *
 * Only counts products WHERE deleted_at IS NULL (active products).
 * This is the DISPLAY count shown to the user in category listings.
 */
const PRODUCT_COUNT_SQL = `(
  SELECT COUNT(*)
  FROM products
  WHERE products.category_id = categories.id
    AND products.deleted_at IS NULL
)::INTEGER AS product_count`;

/**
 * Whitelist of columns that can be used in ORDER BY clauses.
 * Prevents SQL injection by rejecting any column name not in this list.
 */
const ALLOWED_SORT_COLUMNS = ['name', 'created_at', 'updated_at'];

// ── Internal Helpers ─────────────────────────────────────────────────────────

/**
 * Build a WHERE clause and parameter array from a filters object.
 * Reused by findAll() and countAll() to keep filter logic DRY.
 *
 * @param {object} filters        - Filter options
 * @param {string} [filters.search] - Case-insensitive search on category name
 * @param {number} [startIndex=1] - Starting $N parameter index
 * @returns {{ whereClause: string, params: Array, nextIndex: number }}
 */
function buildWhereClause(filters, startIndex = 1) {
  const conditions = [];
  const params = [];
  let idx = startIndex;

  if (filters.search) {
    conditions.push(`LOWER(categories.name) LIKE $${idx}`);
    params.push(`%${filters.search.toLowerCase()}%`);
    idx++;
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
    nextIndex: idx,
  };
}

// ── Repository Methods ───────────────────────────────────────────────────────

/**
 * Retrieve all categories with optional filtering, sorting, and pagination.
 *
 * When called without arguments, returns ALL categories sorted by name ASC.
 * Supports optional filters for future extensibility (search, pagination).
 *
 * Each category includes a `product_count` field counting only active
 * (non-deleted) products.
 *
 * @param {object}  [filters={}]           - Optional filter object
 * @param {string}  [filters.search]       - Case-insensitive name search
 * @param {string}  [filters.sortBy='name'] - Column to sort by
 * @param {string}  [filters.sortOrder='ASC'] - 'ASC' or 'DESC'
 * @param {number}  [filters.page]         - Page number (1-indexed)
 * @param {number}  [filters.limit]        - Items per page
 * @returns {Promise<Array<object>>} Array of category objects (may be empty)
 *
 * @example
 *   // Get all categories (default)
 *   const categories = await findAll();
 *
 *   // Search + sort
 *   const categories = await findAll({ search: 'elec', sortBy: 'created_at', sortOrder: 'DESC' });
 *
 *   // Paginated
 *   const categories = await findAll({ page: 1, limit: 10 });
 */
const findAll = async (filters = {}) => {
  const { sortBy = 'name', sortOrder = 'ASC', page = null, limit = null } = filters;
  const { whereClause, params, nextIndex } = buildWhereClause(filters);

  // Sanitize sort parameters against whitelist
  const column = ALLOWED_SORT_COLUMNS.includes(sortBy) ? sortBy : 'name';
  const direction = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  let sql = `
    SELECT categories.*, ${PRODUCT_COUNT_SQL}
    FROM categories
    ${whereClause}
    ORDER BY categories.${column} ${direction}
  `;

  // Apply pagination if both page and limit are provided
  if (page && limit) {
    const offset = (page - 1) * limit;
    sql += ` LIMIT $${nextIndex} OFFSET $${nextIndex + 1}`;
    params.push(limit, offset);
  }

  const result = await query(sql, params);
  return result.rows;
};

/**
 * Count total categories matching the given filters.
 * Used by the service layer to build pagination metadata.
 *
 * @param {object} [filters={}]       - Same filter object as findAll (search)
 * @returns {Promise<number>}         - Total count of matching categories
 */
const countAll = async (filters = {}) => {
  const { whereClause, params } = buildWhereClause(filters);

  const sql = `SELECT COUNT(*)::INTEGER AS total FROM categories ${whereClause}`;
  const result = await query(sql, params);
  return result.rows[0].total;
};

/**
 * Find a single category by its primary key.
 * Includes product_count for display purposes.
 *
 * @param {number|string} id - Category ID
 * @returns {Promise<object|null>} Category with product_count, or null
 */
const findById = async (id) => {
  const sql = `
    SELECT categories.*, ${PRODUCT_COUNT_SQL}
    FROM categories
    WHERE categories.id = $1
  `;

  const result = await query(sql, [id]);
  return result.rows[0] || null;
};

/**
 * Find a category by exact name (case-insensitive).
 * Used by the service layer to check name uniqueness before CREATE.
 *
 * @param {string} name - Category name to search for
 * @returns {Promise<object|null>} Matching category (id + name only), or null
 */
const findByName = async (name) => {
  const sql = `
    SELECT id, name
    FROM categories
    WHERE LOWER(name) = LOWER($1)
  `;

  const result = await query(sql, [name]);
  return result.rows[0] || null;
};

/**
 * Find a category by name, excluding a specific ID.
 * Used by the service layer to check name uniqueness before UPDATE,
 * allowing a category to keep its own name during update.
 *
 * @param {string}        name - Category name to search for
 * @param {number|string} id   - Category ID to exclude from the search
 * @returns {Promise<object|null>} Matching category (id + name), or null
 */
const findByNameExcludingId = async (name, id) => {
  const sql = `
    SELECT id, name
    FROM categories
    WHERE LOWER(name) = LOWER($1)
      AND id != $2
  `;

  const result = await query(sql, [name, id]);
  return result.rows[0] || null;
};

/**
 * Insert a new category into the database.
 *
 * Returns the created category WITHOUT product_count (always 0 for new
 * categories, and the API spec does not include it in create responses).
 *
 * @param {object} data             - Category data
 * @param {string} data.name        - Category name (must be unique)
 * @param {string} [data.description] - Optional description
 * @returns {Promise<object>}       - Created category
 *
 * @throws {Error} PostgreSQL 23505 if name already exists (UNIQUE violation on LOWER(name))
 */
const create = async ({ name, description }) => {
  const sql = `
    INSERT INTO categories (name, description)
    VALUES ($1, $2)
    RETURNING id, name, description, created_at, updated_at
  `;

  const result = await query(sql, [name, description ?? null]);
  return result.rows[0];
};

/**
 * Update an existing category.
 *
 * Returns the updated category, or null if the ID does not exist.
 * The `updated_at` timestamp is automatically refreshed by the
 * PostgreSQL trigger (fn_set_updated_at).
 *
 * @param {number|string} id        - Category ID to update
 * @param {object}        data      - Updated category data
 * @param {string}        data.name - New category name
 * @param {string}        [data.description] - New description (null to clear)
 * @returns {Promise<object|null>}  - Updated category, or null if not found
 */
const update = async (id, { name, description }) => {
  const sql = `
    UPDATE categories
    SET name = $2, description = $3
    WHERE id = $1
    RETURNING id, name, description, created_at, updated_at
  `;

  const result = await query(sql, [id, name, description ?? null]);
  return result.rows[0] || null;
};

/**
 * Count ALL products assigned to a category (including soft-deleted).
 *
 * Used for DELETE PROTECTION. This counts ALL products, not just active ones,
 * because the FK constraint (ON DELETE RESTRICT) prevents category deletion
 * regardless of product soft-delete status.
 *
 * This is different from the product_count in findAll/findById, which
 * counts only active products for display purposes.
 *
 * @param {number|string} categoryId - Category ID
 * @returns {Promise<number>}        - Total product count (active + soft-deleted)
 */
const countProducts = async (categoryId) => {
  const sql = `
    SELECT COUNT(*)::INTEGER AS total
    FROM products
    WHERE category_id = $1
  `;

  const result = await query(sql, [categoryId]);
  return result.rows[0].total;
};

/**
 * Permanently delete a category from the database (hard delete).
 *
 * Returns the deleted row for confirmation, or null if the ID did not exist.
 * The service layer must verify no products are assigned before calling this.
 *
 * @param {number|string} id - Category ID to delete
 * @returns {Promise<object|null>} - Deleted category, or null if not found
 */
const deleteById = async (id) => {
  const sql = `
    DELETE FROM categories
    WHERE id = $1
    RETURNING id
  `;

  const result = await query(sql, [id]);
  return result.rows[0] || null;
};

module.exports = {
  findAll,
  countAll,
  findById,
  findByName,
  findByNameExcludingId,
  create,
  update,
  countProducts,
  deleteById,
};
