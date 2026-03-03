const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const { protect, authorize } = require('../middleware/auth');

// Viewer: list own cases
router.get(
  '/viewer',
  protect,
  authorize('investigator', 'viewer', 'officer', 'lawyer'),
  caseController.getViewerCases
);

// Lead/team: list evidence under a case
router.get(
  '/:caseId/evidence',
  protect,
  authorize('investigator', 'viewer', 'officer', 'lawyer', 'admin'),
  caseController.getCaseEvidenceForUser
);

// Admin: add team member
router.post(
  '/:id/team',
  protect,
  authorize('admin'),
  caseController.addCaseTeamMember
);

module.exports = router;

// routes/caseRoutes.js
router.get(
  '/admin',
  protect,
  authorize('admin'),
  caseController.getAllCasesForAdmin
);

router.delete(
  '/:caseId/team/:userId',
  protect,
  authorize('admin'),
  caseController.removeCaseTeamMember
);
