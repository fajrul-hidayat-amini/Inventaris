// ============================================================================
// Authentication Routes
// ============================================================================
// Defines route-to-middleware-to-controller wiring for all auth endpoints.
// Each route composes the appropriate middleware chain:
//
//   Public routes:   validator → validateRequest → controller
//   Protected routes: authenticate → controller
//
// Route definitions only — no business logic, no SQL, no validation rules.
//
// Mounted at: /api/v1/auth (via routes/index.js)
// ============================================================================

const { Router } = require('express');
const authController = require('../controllers/authController');
const { registerValidator, loginValidator } = require('../validators/authValidator');
const validateRequest = require('../middlewares/validateRequest');
const authenticate = require('../middlewares/authMiddleware');

const router = Router();

// ── Public Endpoints ─────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/register
 *
 * Create a new user account.
 * Flow: registerValidator → validateRequest → authController.register
 */
router.post(
  '/register',
  registerValidator,
  validateRequest,
  authController.register
);

/**
 * POST /api/v1/auth/login
 *
 * Authenticate with email and password, receive JWT token.
 * Flow: loginValidator → validateRequest → authController.login
 */
router.post(
  '/login',
  loginValidator,
  validateRequest,
  authController.login
);

// ── Protected Endpoints ──────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/logout
 *
 * Log out the current user (stateless — client discards token).
 * Flow: authenticate → authController.logout
 */
router.post(
  '/logout',
  authenticate,
  authController.logout
);

/**
 * GET /api/v1/auth/me
 *
 * Get the authenticated user's profile.
 * Flow: authenticate → authController.getMe
 */
router.get(
  '/me',
  authenticate,
  authController.getMe
);

module.exports = router;
