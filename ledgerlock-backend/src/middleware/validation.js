const { body, param, validationResult } = require('express-validator');

// Validation result handler
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Auth validations
exports.registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
body('role').isIn(['admin', 'officer', 'investigator', 'lawyer', 'viewer']).withMessage('Invalid role'),  body('badgeNumber').optional().trim(),
  body('department').optional().trim()
];

exports.loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

// Evidence validations
exports.evidenceUploadValidation = [
  body('caseNumber').trim().notEmpty().withMessage('Case number is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').isIn(['document', 'image', 'video', 'audio', 'other']).withMessage('Invalid category'),
  body('location').optional().trim(),
  body('collectionDate').isISO8601().withMessage('Valid collection date is required'),
  body('tags').optional().isArray()
];

exports.transferValidation = [
  body('evidenceId').isMongoId().withMessage('Valid evidence ID is required'),
  body('toUserId').isMongoId().withMessage('Valid user ID is required'),
  body('reason').trim().notEmpty().withMessage('Reason is required')
];

exports.accessRequestValidation = [
  body('evidenceId').isMongoId().withMessage('Valid evidence ID is required'),
  body('reason').trim().notEmpty().withMessage('Reason is required')
];

// Admin validations
exports.reviewRequestValidation = [
  body('requestId').isMongoId().withMessage('Valid request ID is required'),
  body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected'),
  body('reviewNotes').optional().trim()
];

// Param validations
exports.mongoIdParam = [
  param('id').isMongoId().withMessage('Valid ID is required')
];
