// ============================================================================
// Authentication Validator — Request Validation Layer
// ============================================================================
// Defines express-validator rule chains for authentication endpoints.
// Each validator is an array of validation chains that run BEFORE the
// controller, ensuring only well-formed requests reach the service layer.
//
// Responsibilities:
//   ✅ Validate request body format and field constraints
//   ✅ Sanitize input (trim whitespace, normalize email)
//   ✅ Provide clear, user-friendly error messages
//
// NOT responsible for:
//   ✗ Checking if email exists in database  (→ service layer)
//   ✗ Comparing passwords                   (→ service layer)
//   ✗ Business rule enforcement             (→ service layer)
//
// Usage in routes:
//   const { registerValidator } = require('../validators/authValidator');
//   const validateRequest = require('../middlewares/validateRequest');
//   router.post('/register', registerValidator, validateRequest, controller.register);
// ============================================================================

const { body } = require('express-validator');

// ── Reusable Validation Chains ───────────────────────────────────────────────
// Email validation is shared between register and login to avoid duplication.

/**
 * Email field validation chain.
 * Reused by both registerValidator and loginValidator.
 *
 * Rules:
 *   - Required (not empty)
 *   - Trimmed of leading/trailing whitespace
 *   - Must be a valid email format (RFC 5322)
 *   - Normalized (lowercase domain, remove dots in gmail, etc.)
 */
const emailRules = () =>
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Email must be a valid email address')
    .normalizeEmail();

// ── Register Validator ───────────────────────────────────────────────────────

/**
 * Validation rules for POST /api/auth/register
 *
 * Validates:
 *   - name:     required, trimmed, 3–100 characters
 *   - email:    required, trimmed, valid format, normalized, max 255
 *   - password: required, 8–100 characters, must contain uppercase +
 *               lowercase + number
 *
 * These rules check FORMAT only. Business rules (e.g., "email already exists")
 * are enforced by the service layer.
 */
const registerValidator = [
  // Name: required, trimmed, 3-100 characters
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 3 })
    .withMessage('Name must be at least 3 characters')
    .isLength({ max: 100 })
    .withMessage('Name must not exceed 100 characters'),

  // Email: required, valid format, normalized, max 255
  emailRules()
    .isLength({ max: 255 })
    .withMessage('Email must not exceed 255 characters'),

  // Password: required, 8-100 characters, complexity requirements
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .isLength({ max: 100 })
    .withMessage('Password must not exceed 100 characters')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number'),
];

// ── Login Validator ──────────────────────────────────────────────────────────

/**
 * Validation rules for POST /api/auth/login
 *
 * Validates:
 *   - email:    required, trimmed, valid format, normalized
 *   - password: required, not empty
 *
 * Password complexity is NOT checked during login — the user already
 * set their password during registration. We only verify that the field
 * is present and non-empty.
 */
const loginValidator = [
  // Email: required, valid format, normalized
  emailRules(),

  // Password: required, not empty (no complexity check)
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

module.exports = {
  registerValidator,
  loginValidator,
};
