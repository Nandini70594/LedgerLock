const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const userController = require('../controllers/userController');

// Get current user's settings + basic profile
router.get('/me/settings', protect, userController.getMeSettings);

// Update current user's settings + basic profile
router.put('/me/settings', protect, userController.updateMeSettings);

module.exports = router;
