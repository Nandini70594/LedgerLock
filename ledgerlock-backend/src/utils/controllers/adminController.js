const AccessRequest = require('../models/AccessRequest');
const Evidence = require('../models/Evidence');
const User = require('../models/User');
const blockchainService = require('../services/blockchainService');
const auditService = require('../services/auditService');
const logger = require('../utils/logger');

// @desc    Get all access requests
// @route   GET /api/admin/requests
// @access  Private (Admin)
exports.getAccessRequests = async (req, res, next) => {
  try {
    const { status } = req.query;

    const filter = {};
    if (status) {
      filter.status = status;
    }

    const requests = await AccessRequest.find(filter)
      .populate('evidenceId', 'title caseNumber category')
      .populate('requestedBy', 'name email role badgeNumber')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve access request
// @route   POST /api/admin/approve-request
// @access  Private (Admin)
exports.approveRequest = async (req, res, next) => {
  try {
    const { requestId, reviewNotes, expiresInDays } = req.body;

    const accessRequest = await AccessRequest.findById(requestId)
      .populate('evidenceId')
      .populate('requestedBy');

    if (!accessRequest) {
      return res.status(404).json({
        success: false,
        message: 'Access request not found'
      });
    }

    if (accessRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request has already been reviewed'
      });
    }

    // Grant access on blockchain if wallet address exists
    let blockchainTxHash;
    if (accessRequest.requestedBy.walletAddress) {
      const blockchainResult = await blockchainService.grantAccess(
        accessRequest.evidenceId.blockchainEvidenceId,
        accessRequest.requestedBy.walletAddress
      );
      blockchainTxHash = blockchainResult.transactionHash;
    }

    // Update request
    accessRequest.status = 'approved';
    accessRequest.reviewedBy = req.user._id;
    accessRequest.reviewedAt = new Date();
    accessRequest.reviewNotes = reviewNotes;
    accessRequest.blockchainTxHash = blockchainTxHash;

    if (expiresInDays) {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + parseInt(expiresInDays));
      accessRequest.expiresAt = expiryDate;
    }

    await accessRequest.save();

    // Log audit trail
    await auditService.logAction({
      evidenceId: accessRequest.evidenceId._id,
      action: 'accessed',
      performedBy: req.user._id,
      toUser: accessRequest.requestedBy._id,
      blockchainTxHash,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      details: `Access granted to ${accessRequest.requestedBy.name}`
    });

    logger.info(`Access request approved: ${requestId}`);

    res.status(200).json({
      success: true,
      message: 'Access request approved',
      data: accessRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject access request
// @route   POST /api/admin/reject-request
// @access  Private (Admin)
exports.rejectRequest = async (req, res, next) => {
  try {
    const { requestId, reviewNotes } = req.body;

    const accessRequest = await AccessRequest.findById(requestId);

    if (!accessRequest) {
      return res.status(404).json({
        success: false,
        message: 'Access request not found'
      });
    }

    if (accessRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request has already been reviewed'
      });
    }

    // Update request
    accessRequest.status = 'rejected';
    accessRequest.reviewedBy = req.user._id;
    accessRequest.reviewedAt = new Date();
    accessRequest.reviewNotes = reviewNotes;
    await accessRequest.save();

    logger.info(`Access request rejected: ${requestId}`);

    res.status(200).json({
      success: true,
      message: 'Access request rejected',
      data: accessRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all evidence
// @route   GET /api/admin/evidence
// @access  Private (Admin)
exports.getAllEvidence = async (req, res, next) => {
  try {
    const evidence = await Evidence.find()
      .populate('uploadedBy', 'name email role')
      .populate('currentOwner', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: evidence.length,
      data: evidence
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEvidence = await Evidence.countDocuments();
    const pendingRequests = await AccessRequest.countDocuments({ status: 'pending' });
    const recentActivity = await auditService.getRecentActivity(10);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalEvidence,
        pendingRequests,
        recentActivity
      }
    });
  } catch (error) {
    next(error);
  }
};
