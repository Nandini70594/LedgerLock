const express = require('express');
const router = express.Router();
const evidenceController = require('../controllers/evidenceController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  evidenceUploadValidation,
  transferValidation,
  accessRequestValidation,
  mongoIdParam,
  validate
} = require('../middleware/validation');

router.post(
  '/upload',
  protect,
  authorize('officer', 'admin'),
  upload.single('file'),
  evidenceUploadValidation,
  validate,
  evidenceController.uploadEvidence
);

router.get(
  '/:id',
  protect,
  mongoIdParam,
  validate,
  evidenceController.getEvidenceById
);

router.get(
  '/user/:id',
  protect,
  mongoIdParam,
  validate,
  evidenceController.getUserEvidence
);

router.post(
  '/transfer',
  protect,
  authorize('officer', 'admin'),
  transferValidation,
  validate,
  evidenceController.transferEvidence
);

router.post(
  '/request-access',
  protect,
  accessRequestValidation,
  validate,
  evidenceController.requestAccess
);

router.get(
  '/audit/:id',
  protect,
  mongoIdParam,
  validate,
  evidenceController.getAuditTrail
);

module.exports = router;
