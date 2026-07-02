// ============================================================================
// JWT Utility — Token Generation & Verification
// ============================================================================
// Provides reusable functions for JWT operations used by:
//   - Auth Service: generates tokens on register/login
//   - Auth Middleware: verifies tokens on protected routes
//
// Configuration is read from environment variables via config/environment.js:
//   - JWT_SECRET:     signing key
//   - JWT_EXPIRES_IN: token lifetime (default: '24h')
//
// Token Payload Convention:
//   { id: <user_id>, email: <user_email> }
//   Additional claims (iat, exp) are added automatically by jsonwebtoken.
// ============================================================================

const jwt = require('jsonwebtoken');
const env = require('../config/environment');

/**
 * Generate a signed JWT access token.
 *
 * @param {object} payload - Data to encode in the token (e.g., { id, email })
 * @returns {string}       - Signed JWT string
 *
 * @example
 *   const token = generateAccessToken({ id: 1, email: 'john@example.com' });
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
};

/**
 * Verify and decode a JWT access token.
 *
 * @param {string} token - JWT string to verify
 * @returns {object}     - Decoded payload (includes id, email, iat, exp)
 * @throws {JsonWebTokenError}  - If the token signature is invalid
 * @throws {TokenExpiredError}  - If the token has expired
 *
 * @example
 *   const decoded = verifyAccessToken(token);
 *   console.log(decoded.id);    // 1
 *   console.log(decoded.email); // 'john@example.com'
 */
const verifyAccessToken = (token) => {
  return jwt.verify(token, env.jwt.secret);
};

module.exports = { generateAccessToken, verifyAccessToken };
