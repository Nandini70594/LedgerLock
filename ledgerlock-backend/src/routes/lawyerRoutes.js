const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../utils/middleware/auth');
const dashboardController = require('../utils/controllers/dashboardController');

router.get(
  '/dashboard',
  protect,
  authorize('officer', 'lawyer'),
  dashboardController.getLawyerDashboard
);

module.exports = router;
