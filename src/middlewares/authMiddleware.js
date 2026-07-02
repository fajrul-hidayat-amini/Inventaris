// ============================================================================
// Authentication Middleware — JWT Verification
// ============================================================================
// Protects routes by verifying the JWT Bearer token from the Authorization
// header. On success, attaches the decoded user payload to req.user.
//
// Flow:
//   1. Read the Authorization header
//   2. Validate the Bearer scheme format
//   3. Extract the token string
//   4. Verify signature and expiry using jwt.js utility
//   5. Attach decoded payload { id, email, iat, exp } to req.user
//   6. Call next() — the request proceeds to the controller
//
// On failure:
//   - Missing header   → 401 "Access token is missing or invalid"
//   - Invalid format   → 401 "Access token is missing or invalid"
//   - Bad signature    → 401 (via global error handler: JsonWebTokenError)
//   - Expired token    → 401 (via global error handler: TokenExpiredError)
//
// Usage in routes:
//   const authenticate = require('../middlewares/authMiddleware');
//   router.get('/categories', authenticate, controller.getAll);
// ============================================================================

const { verifyAccessToken } = require('../utils/jwt');
const { HTTP_STATUS, MESSAGES } = require('../constants');
const { sendError } = require('../utils/responseHelper');

/**
 * Express middleware that verifies JWT authentication.
 *
 * After successful verification, req.user will contain:
 *   { id: number, email: string, iat: number, exp: number }
 */
const authenticate = (req, res, next) => {
  try {
    // Step 1: Get the Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, MESSAGES.UNAUTHORIZED);
    }

    // Step 2: Validate Bearer scheme format
    if (!authHeader.startsWith('Bearer ')) {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, MESSAGES.UNAUTHORIZED);
    }

    // Step 3: Extract the token (everything after 'Bearer ')
    const token = authHeader.split(' ')[1];

    if (!token) {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, MESSAGES.UNAUTHORIZED);
    }

    // Step 4: Verify the token (throws JsonWebTokenError or TokenExpiredError)
    const decoded = verifyAccessToken(token);

    // Step 5: Attach user info to the request object
    req.user = {
      id: decoded.id,
      email: decoded.email,
    };

    // Step 6: Proceed to the next middleware/controller
    next();
  } catch (error) {
    // JWT verification errors (JsonWebTokenError, TokenExpiredError)
    // are forwarded to the global error handler, which returns 401
    next(error);
  }
};

module.exports = authenticate;
