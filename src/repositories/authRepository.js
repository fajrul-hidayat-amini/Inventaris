// ============================================================================
// Authentication Repository — Data Access Layer
// ============================================================================
// Handles all PostgreSQL queries related to users/authentication.
//
// Responsibilities:
//   ✅ Execute parameterized SQL queries
//   ✅ Return plain JavaScript objects (or null)
//   ✅ Propagate database errors to the caller
//
// NOT responsible for:
//   ✗ Password hashing or comparison (→ service layer)
//   ✗ JWT generation or verification (→ service layer)
//   ✗ Request validation            (→ validator layer)
//   ✗ HTTP responses                (→ controller layer)
//
// All queries use parameterized placeholders ($1, $2, ...) to prevent
// SQL injection. No string concatenation is used in any query.
// ============================================================================

const { query } = require('../config/database');

/**
 * Find a user by email address.
 *
 * Used by the auth service during LOGIN to retrieve the user record
 * including the password hash for bcrypt comparison.
 *
 * **Includes password hash** — the service layer is responsible for
 * ensuring the hash is never exposed in API responses.
 *
 * @param {string} email - The email address to search for
 * @returns {Promise<object|null>} User object with password, or null if not found
 *
 * @example
 *   const user = await findUserByEmail('john@example.com');
 *   // { id: 1, name: 'John', email: 'john@example.com', password: '$2b$10$...', created_at, updated_at }
 *   // or null
 */
const findUserByEmail = async (email) => {
  const sql = `
    SELECT id, name, email, password, created_at, updated_at
    FROM users
    WHERE email = $1
  `;

  const result = await query(sql, [email]);
  return result.rows[0] || null;
};

/**
 * Find a user by their primary key (ID).
 *
 * Used by the auth service to retrieve user profile data (e.g., /me endpoint).
 * Also useful for verifying that a user referenced by a JWT still exists.
 *
 * **Excludes password hash** — this query is never used for authentication,
 * so the password column is intentionally omitted.
 *
 * @param {number} id - The user's primary key
 * @returns {Promise<object|null>} User object without password, or null if not found
 *
 * @example
 *   const user = await findUserById(1);
 *   // { id: 1, name: 'John', email: 'john@example.com', created_at, updated_at }
 *   // or null
 */
const findUserById = async (id) => {
  const sql = `
    SELECT id, name, email, created_at, updated_at
    FROM users
    WHERE id = $1
  `;

  const result = await query(sql, [id]);
  return result.rows[0] || null;
};

/**
 * Insert a new user into the database.
 *
 * Used by the auth service during REGISTRATION. The password must already
 * be hashed by the service layer before calling this function.
 *
 * Returns the created user WITHOUT the password hash, using PostgreSQL's
 * RETURNING clause to avoid a second SELECT query.
 *
 * @param {object} user          - The user data to insert
 * @param {string} user.name     - User's display name
 * @param {string} user.email    - User's email address (must be unique)
 * @param {string} user.password - Bcrypt-hashed password (NOT plaintext)
 * @returns {Promise<object>}    - The created user (id, name, email, created_at)
 *
 * @throws {Error} PostgreSQL error 23505 if email already exists (UNIQUE violation)
 *
 * @example
 *   const newUser = await createUser({
 *     name: 'John Doe',
 *     email: 'john@example.com',
 *     password: '$2b$10$hashedPasswordHere...'
 *   });
 *   // { id: 1, name: 'John Doe', email: 'john@example.com', created_at: '2026-...' }
 */
const createUser = async ({ name, email, password }) => {
  const sql = `
    INSERT INTO users (name, email, password)
    VALUES ($1, $2, $3)
    RETURNING id, name, email, created_at
  `;

  const result = await query(sql, [name, email, password]);
  return result.rows[0];
};

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
};
