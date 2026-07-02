// ============================================================================
// Authentication Controller — Presentation Layer
// ============================================================================
// Thin controller that connects HTTP requests to the auth service.
// Each method follows the same pattern:
//   1. Extract data from the request (body, params, user)
//   2. Call the appropriate service method
//   3. Send a standardized JSON response
//   4. Forward unexpected errors to the global error handler via next()
//
// Responsibilities:
//   ✅ Receive HTTP requests
//   ✅ Delegate to authService
//   ✅ Send responses using responseHelper
//   ✅ Forward errors via next(error)
//
// NOT responsible for:
//   ✗ Validating input fields    (→ validator layer)
//   ✗ Business logic             (→ service layer)
//   ✗ Database queries            (→ repository layer)
//   ✗ Password hashing / JWT     (→ utility layer)
// ============================================================================

const authService = require('../services/authService');
const { sendSuccess } = require('../utils/responseHelper');
const { HTTP_STATUS, MESSAGES } = require('../constants');

/**
 * POST /api/auth/register
 *
 * Creates a new user account and returns a JWT token.
 * The user is automatically logged in after registration.
 *
 * Request body is validated by authValidator before reaching this method.
 * Business rules (duplicate email, password hashing) are handled by authService.
 *
 * @param {object} req - Express request (req.body: { name, email, password })
 * @param {object} res - Express response
 * @param {Function} next - Express next middleware
 */
const register = async (req, res, next) => {
  try {
    const { user, token } = await authService.register(req.body);

    return sendSuccess(res, HTTP_STATUS.CREATED, MESSAGES.REGISTER_SUCCESS, {
      user,
      token,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 *
 * Authenticates a user with email and password, returns a JWT token.
 *
 * The service returns a generic "Invalid email or password" error for both
 * wrong email and wrong password — the controller does not distinguish
 * between the two cases (security by design).
 *
 * @param {object} req - Express request (req.body: { email, password })
 * @param {object} res - Express response
 * @param {Function} next - Express next middleware
 */
const login = async (req, res, next) => {
  try {
    const { user, token } = await authService.login(req.body);

    return sendSuccess(res, HTTP_STATUS.OK, MESSAGES.LOGIN_SUCCESS, {
      user,
      token,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 *
 * Logs out the current user. The auth middleware has already verified
 * the JWT token before this method is reached.
 *
 * Since our backend is stateless, logout is a server acknowledgement.
 * The client is responsible for discarding the stored token.
 *
 * @param {object} req - Express request (req.user set by authMiddleware)
 * @param {object} res - Express response
 * @param {Function} next - Express next middleware
 */
const logout = async (req, res, next) => {
  try {
    await authService.logout();

    return sendSuccess(res, HTTP_STATUS.OK, MESSAGES.LOGOUT_SUCCESS, null);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 *
 * Returns the profile of the currently authenticated user.
 * The user ID is extracted from the JWT payload (set by authMiddleware).
 *
 * If the user account has been deleted after the token was issued,
 * the service throws a 404 error.
 *
 * @param {object} req - Express request (req.user.id set by authMiddleware)
 * @param {object} res - Express response
 * @param {Function} next - Express next middleware
 */
const getMe = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user.id);

    return sendSuccess(res, HTTP_STATUS.OK, 'User profile retrieved successfully', user);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
};
