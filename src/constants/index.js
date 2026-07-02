// ============================================================================
// HTTP Status Codes, Messages, and PostgreSQL Error Codes
// ============================================================================
// Centralized constants used across all layers of the application.
// This prevents magic numbers and strings scattered throughout the codebase.
// ============================================================================

const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE: 422,
  INTERNAL_ERROR: 500,
};

const MESSAGES = {
  // General
  INTERNAL_ERROR: 'Internal server error',
  ROUTE_NOT_FOUND: 'The requested endpoint does not exist',
  VALIDATION_FAILED: 'Validation failed',

  // Auth
  UNAUTHORIZED: 'Access token is missing or invalid',
  TOKEN_EXPIRED: 'Token has expired',
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_ALREADY_EXISTS: 'Email already registered',
  REGISTER_SUCCESS: 'User registered successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',

  // Category
  CATEGORY_CREATED: 'Category created successfully',
  CATEGORIES_RETRIEVED: 'Categories retrieved successfully',
  CATEGORY_RETRIEVED: 'Category retrieved successfully',
  CATEGORY_UPDATED: 'Category updated successfully',
  CATEGORY_DELETED: 'Category deleted successfully',
  CATEGORY_NOT_FOUND: 'Category not found',
  CATEGORY_NAME_EXISTS: 'Category name already exists',
  CATEGORY_HAS_PRODUCTS: 'Cannot delete category',

  // Product
  PRODUCT_CREATED: 'Product created successfully',
  PRODUCTS_RETRIEVED: 'Products retrieved successfully',
  PRODUCT_RETRIEVED: 'Product retrieved successfully',
  PRODUCT_UPDATED: 'Product updated successfully',
  PRODUCT_DELETED: 'Product deleted successfully',
  PRODUCT_NOT_FOUND: 'Product not found',
  SKU_ALREADY_EXISTS: 'SKU already exists',
  PRODUCT_NAME_EXISTS: 'Product name already exists in this category',
};

// PostgreSQL error codes (prefix 23 = integrity constraint violation)
const PG_ERROR_CODES = {
  UNIQUE_VIOLATION: '23505',
  FOREIGN_KEY_VIOLATION: '23503',
  CHECK_VIOLATION: '23514',
  NOT_NULL_VIOLATION: '23502',
};

module.exports = { HTTP_STATUS, MESSAGES, PG_ERROR_CODES };
