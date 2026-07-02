// ============================================================================
// Authentication Service — Business Logic Layer
// ============================================================================
// Contains ALL authentication business logic. Orchestrates:
//   - Repository    (database access)
//   - Password util (hashing, comparison)
//   - JWT util      (token generation)
//   - AppError      (business rule violations)
//
// Responsibilities:
//   ✅ Enforce business rules (unique email, valid credentials)
//   ✅ Hash passwords before storage
//   ✅ Compare passwords during login
//   ✅ Generate JWT tokens
//   ✅ Throw AppError for expected failures
//
// NOT responsible for:
//   ✗ Accessing req/res objects       (→ controller layer)
//   ✗ Sending HTTP responses          (→ controller layer)
//   ✗ Executing SQL queries directly  (→ repository layer)
//   ✗ Validating request input        (→ validator layer)
// ============================================================================

const authRepository = require('../repositories/authRepository');
const { hashPassword, comparePassword } = require('../utils/password');
const { generateAccessToken } = require('../utils/jwt');
const AppError = require('../errors/AppError');
const { HTTP_STATUS, MESSAGES } = require('../constants');

/**
 * Register a new user account.
 *
 * Business flow:
 *   1. Check if email is already taken (proactive check for better UX)
 *   2. Hash the plaintext password with bcrypt
 *   3. Insert the user into the database
 *   4. Generate a JWT so the user is logged in immediately after registration
 *   5. Return the user profile and token
 *
 * Why check email before INSERT?
 *   The database has a UNIQUE constraint on email that will also catch
 *   duplicates. However, checking first provides a clear, user-friendly
 *   error message ("Email already registered") instead of a generic
 *   constraint violation. The DB constraint remains as a safety net
 *   against race conditions.
 *
 * @param {object} data          - Registration data
 * @param {string} data.name     - User's display name
 * @param {string} data.email    - User's email address
 * @param {string} data.password - Plaintext password (will be hashed)
 * @returns {Promise<{user: object, token: string}>}
 *
 * @throws {AppError} 409 - Email already registered
 */
const register = async ({ name, email, password }) => {
  // Step 1: Check if email already exists
  const existingUser = await authRepository.findUserByEmail(email);

  if (existingUser) {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.EMAIL_ALREADY_EXISTS);
  }

  // Step 2: Hash the plaintext password
  const hashedPassword = await hashPassword(password);

  // Step 3: Create user in database (password is already hashed)
  const user = await authRepository.createUser({
    name,
    email,
    password: hashedPassword,
  });

  // Step 4: Generate JWT for immediate login after registration
  const token = generateAccessToken({ id: user.id, email: user.email });

  // Step 5: Return user profile + token
  return { user, token };
};

/**
 * Authenticate a user with email and password.
 *
 * Business flow:
 *   1. Look up the user by email
 *   2. If not found → throw generic "Invalid email or password"
 *   3. Compare the plaintext password against the stored bcrypt hash
 *   4. If mismatch → throw the SAME generic error (never reveal which field is wrong)
 *   5. Generate a JWT token
 *   6. Strip the password hash from the user object before returning
 *
 * Security: The error message is intentionally vague ("Invalid email or password")
 * regardless of whether the email doesn't exist or the password is wrong.
 * This prevents attackers from enumerating valid email addresses.
 *
 * @param {object} data          - Login credentials
 * @param {string} data.email    - User's email address
 * @param {string} data.password - Plaintext password to verify
 * @returns {Promise<{user: object, token: string}>}
 *
 * @throws {AppError} 401 - Invalid email or password
 */
const login = async ({ email, password }) => {
  // Step 1: Find user by email (includes password hash for comparison)
  const user = await authRepository.findUserByEmail(email);

  // Step 2: User not found — use generic message
  if (!user) {
    throw new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.INVALID_CREDENTIALS);
  }

  // Step 3: Compare plaintext password with stored bcrypt hash
  const isPasswordValid = await comparePassword(password, user.password);

  // Step 4: Password mismatch — use the SAME generic message
  if (!isPasswordValid) {
    throw new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.INVALID_CREDENTIALS);
  }

  // Step 5: Generate JWT token
  const token = generateAccessToken({ id: user.id, email: user.email });

  // Step 6: Remove password hash before returning
  // Using destructuring to create a clean user object without the password
  const { password: _hash, ...userWithoutPassword } = user;

  return { user: userWithoutPassword, token };
};

/**
 * Log out the current user.
 *
 * Our backend is STATELESS — JWTs are not stored server-side, so there
 * is no token blacklist to update. The client is responsible for
 * discarding the stored token.
 *
 * This function exists to:
 *   1. Provide a clean service-layer interface for the controller
 *   2. Allow future enhancement (e.g., token blacklisting) without
 *      changing the controller or route
 *
 * The auth middleware has already verified the token before this is called,
 * so we simply return success.
 *
 * @returns {Promise<null>}
 */
const logout = async () => {
  // Stateless logout — no server-side action required.
  // The auth middleware already verified the token is valid.
  // The client discards the token on its side.
  return null;
};

/**
 * Get the currently authenticated user's profile.
 *
 * Used by the GET /api/auth/me endpoint to return the user's profile
 * based on the user ID extracted from the verified JWT token.
 *
 * @param {number} userId - The authenticated user's ID (from req.user.id)
 * @returns {Promise<object>} User profile (id, name, email, created_at, updated_at)
 *
 * @throws {AppError} 404 - User not found (account may have been deleted
 *                          after the token was issued)
 */
const getCurrentUser = async (userId) => {
  const user = await authRepository.findUserById(userId);

  if (!user) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  return user;
};

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
};
