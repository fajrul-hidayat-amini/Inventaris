// ============================================================================
// Express Application Configuration
// ============================================================================
// Configures the Express app with middleware and routes.
// This file does NOT start the HTTP server — that happens in server.js.
//
// Separation rationale:
//   app.js  → Express configuration (testable in isolation)
//   server.js → Server bootstrap (database connection + listen)
// ============================================================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const routes = require('./src/routes');
const notFoundHandler = require('./src/middlewares/notFoundHandler');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();

// ── 1. Security Headers ─────────────────────────────────────────────────────
// Helmet sets various HTTP headers to help protect the app from well-known
// web vulnerabilities (XSS, clickjacking, MIME sniffing, etc.)
app.use(helmet());

// ── 2. CORS ──────────────────────────────────────────────────────────────────
// Enable Cross-Origin Resource Sharing for all origins.
// Required for Flutter web/mobile to communicate with the API.
app.use(cors());

// ── 3. Request Logging ───────────────────────────────────────────────────────
// Morgan logs every HTTP request. 'dev' format shows concise colored output.
const logFormat = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';
app.use(morgan(logFormat));

// ── 4. Body Parsing ──────────────────────────────────────────────────────────
// Parse incoming JSON request bodies (Content-Type: application/json)
app.use(express.json());

// Parse URL-encoded form data (Content-Type: application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: false }));

// ── 5. API Routes ────────────────────────────────────────────────────────────
// All routes are prefixed with /api/v1 (versioned API)
app.use('/api/v1', routes);

// ── 6. 404 Handler ───────────────────────────────────────────────────────────
// Catches any request that didn't match a registered route
app.use(notFoundHandler);

// ── 7. Global Error Handler ──────────────────────────────────────────────────
// Must be the LAST middleware — catches all errors from routes and middleware
app.use(errorHandler);

module.exports = app;
