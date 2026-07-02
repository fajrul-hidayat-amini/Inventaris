// ============================================================================
// Environment Configuration — Loader & Validator
// ============================================================================
// Loads environment variables from process.env (populated by dotenv)
// and exports them as a structured configuration object.
//
// validateEnv() is called at startup to ensure all required variables
// are present BEFORE the server attempts to connect or serve requests.
// ============================================================================

const requiredEnvVars = [
  'DB_HOST',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'JWT_SECRET',
];

/**
 * Validate that all required environment variables are set.
 * Throws an error listing all missing variables if any are absent.
 */
function validateEnv() {
  const missing = requiredEnvVars.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables:\n  - ${missing.join('\n  - ')}\n\nCopy .env.example to .env and fill in the values.`
    );
  }
}

module.exports = {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',

  db: {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },

  bcrypt: {
    saltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10,
  },

  validateEnv,
};
