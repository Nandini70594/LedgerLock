const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { reviewRequestValidation, validate } = require('../middleware/validation');

// All routes require admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/requests', adminController.getAccessRequests);
router.post('/approve-request', reviewRequestValidation, validate, adminController.approveRequest);
router.post('/reject-request', reviewRequestValidation, validate, adminController.rejectRequest);
router.get('/users', adminController.getAllUsers);
router.get('/evidence', adminController.getAllEvidence);
router.get('/stats', adminController.getStats);

module.exports = router;
