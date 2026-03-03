const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const dashboardController = require('../controllers/dashboardController');

// Admin Dashboard Routes
router.get(
    '/admin',
    protect,
    authorize('admin'),
    dashboardController.getAdminDashboard
);

// Lawyer/Investigator Dashboard Routes
router.get(
    '/lawyer',
    protect,
    authorize('investigator', 'officer'),
    dashboardController.getLawyerDashboard
);

// System Health (Admin only)
router.get(
    '/system-health',
    protect,
    authorize('admin'),
    dashboardController.getSystemHealth
);

// Activity Feed (accessible by all authenticated users)
router.get(
    '/activity-feed',
    protect,
    dashboardController.getActivityFeed
);

module.exports = router;
