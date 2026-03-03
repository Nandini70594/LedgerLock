const express = require('express');
const router = express.Router();
const evidenceController = require('../controllers/evidenceController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const Evidence = require('../models/Evidence');
const axios = require('axios');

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
  authorize('officer', 'lawyer'),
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
  '/audit',
  protect,
  authorize('admin', 'officer', 'lawyer'),
  evidenceController.getAllAuditTrail
);

router.get(
  '/audit/:id',
  protect,
  mongoIdParam,
  validate,
  evidenceController.getAuditTrail
);

router.get(
  '/audit/export',
  protect,
  authorize('admin', 'officer', 'lawyer'),
  evidenceController.exportAuditTrail
);

router.get(
  '/download/:id',
  protect,
  mongoIdParam,
  validate,
  evidenceController.downloadEvidence
);

// Viewer routes
router.get(
  '/viewer/stats',
  protect,
  authorize('investigator', 'viewer'),
  evidenceController.getViewerStats
);

router.get(
  '/viewer/recent',
  protect,
  authorize('investigator', 'viewer'),
  evidenceController.getViewerRecent
);


module.exports = router;
