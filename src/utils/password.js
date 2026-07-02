// ============================================================================
// Password Utility — Hashing & Comparison
// ============================================================================
// Provides reusable bcrypt functions used by:
//   - Auth Service (register): hashes the plaintext password before storage
//   - Auth Service (login):    compares plaintext input against stored hash
//
// Configuration:
//   - Salt rounds are read from config/environment.js (default: 10)
//   - Higher rounds = more secure but slower (10 is the recommended default)
//
// Security Notes:
//   - bcrypt automatically generates a unique salt per hash
//   - The salt is embedded in the hash string, so no separate salt storage
//   - bcrypt.compare is timing-safe (resistant to timing attacks)
// ============================================================================

const bcrypt = require('bcrypt');
const env = require('../config/environment');

/**
 * Hash a plaintext password using bcrypt.
 *
 * @param {string} plainPassword - The plaintext password to hash
 * @returns {Promise<string>}    - The bcrypt hash (60 characters)
 *
 * @example
 *   const hash = await hashPassword('Password123!');
 *   // '$2b$10$EixZaYVK1fsbw1ZfbX3OXe...'
 */
const hashPassword = async (plainPassword) => {
  return bcrypt.hash(plainPassword, env.bcrypt.saltRounds);
};

/**
 * Compare a plaintext password against a bcrypt hash.
 *
 * @param {string} plainPassword  - The plaintext password to check
 * @param {string} hashedPassword - The stored bcrypt hash
 * @returns {Promise<boolean>}    - true if passwords match, false otherwise
 *
 * @example
 *   const isMatch = await comparePassword('Password123!', storedHash);
 *   if (!isMatch) throw new AppError(401, 'Invalid credentials');
 */
const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

module.exports = { hashPassword, comparePassword };
