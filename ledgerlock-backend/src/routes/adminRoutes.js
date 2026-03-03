// const express = require('express');
// const router = express.Router();
// const adminController = require('../controllers/adminController');
// const { protect, authorize } = require('../middleware/auth');
// const { reviewRequestValidation, validate } = require('../middleware/validation');
// const auditService = require('../services/auditService');

// // All routes require admin role
// router.use(protect);
// router.use(authorize('admin'));

// router.get('/requests', adminController.getAccessRequests);
// router.post('/approve-request', reviewRequestValidation, validate, adminController.approveRequest);
// router.post('/reject-request', reviewRequestValidation, validate, adminController.rejectRequest);
// router.get('/users', adminController.getAllUsers);
// router.get('/evidence', adminController.getAllEvidence);
// router.get('/users', adminController.getAllUsers);
// router.get('/stats', protect, authorize('admin'), adminController.getAdminStats);

// router.post('/users', adminController.createUser);
// router.put('/users/:id', adminController.updateUser);
// router.delete('/users/:id', adminController.deleteUser);


// router.get('/activity', async (req, res, next) => {
//   try {
//     // last 50 actions for the audit trail page
//     const logs = await auditService.getRecentActivity(50);
//     res.status(200).json({
//       success: true,
//       count: logs.length,
//       data: logs,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// router.get(
//   '/users',
//   protect,
//   authorize('admin'),
//   adminController.getInvestigatorsAndViewers
// );

// router.get(
//   '/recent-evidence',
//   protect,
//   authorize('admin'),
//   adminController.getRecentEvidence
// );


// module.exports = router;


const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { reviewRequestValidation, validate } = require('../middleware/validation');
const auditService = require('../services/auditService');

// All routes require admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/requests', adminController.getAccessRequests);
router.post(
  '/approve-request',
  reviewRequestValidation,
  validate,
  adminController.approveRequest
);
router.post(
  '/reject-request',
  reviewRequestValidation,
  validate,
  adminController.rejectRequest
);

// users CRUD
router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// stats for dashboards / analytics
router.get('/stats', adminController.getAdminStats);

// all evidence list
router.get('/evidence', adminController.getAllEvidence);

// audit activity (admin audit page)
router.get('/activity', async (req, res, next) => {
  try {
    const logs = await auditService.getRecentActivity(50);
    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (err) {
    next(err);
  }
});

// investigators / viewers helper
router.get('/investigators-viewers', adminController.getInvestigatorsAndViewers);

// recent evidence for dashboard
router.get('/recent-evidence', adminController.getRecentEvidence);

module.exports = router;
