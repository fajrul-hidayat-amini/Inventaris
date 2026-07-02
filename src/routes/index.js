// ============================================================================
// Route Aggregator
// ============================================================================
// Central entry point for all API routes. Registers each module's routes
// under the appropriate URL prefix.
//
// All routes are mounted under /api/v1 (set in app.js):
//   /api/v1/health       → Health check (no auth)
//   /api/v1/auth/*       → Authentication (register, login, logout, me)
//   /api/v1/categories/* → Category CRUD (create, read, update, delete)
//   /api/v1/products/*   → Product CRUD + search + filter + soft delete
// ============================================================================

const { Router } = require('express');
const authRoutes = require('./authRoutes');
const categoryRoutes = require('./categoryRoutes');
const productRoutes = require('./productRoutes');
const dashboardRoutes = require('./dashboardRoutes');

const router = Router();

// ── Health Check ─────────────────────────────────────────────────────────────
// GET /api/v1/health — Verify the API is running (no auth required)
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    },
  });
});

// ── Module Routes ────────────────────────────────────────────────────────────
router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;
