const { Router } = require('express');
const dashboardController = require('../controllers/dashboardController');
const authenticate = require('../middlewares/authMiddleware');

const router = Router();

// Protect all dashboard routes
router.use(authenticate);

router.get('/summary', dashboardController.getDashboardSummary);

module.exports = router;
