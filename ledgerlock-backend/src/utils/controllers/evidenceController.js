const Evidence = require('../models/Evidence');
const AccessRequest = require('../models/AccessRequest');
const User = require('../models/User');
const ipfsService = require('../services/ipfsService');
const blockchainService = require('../services/blockchainService');
const auditService = require('../services/auditService');
const logger = require('../utils/logger');

// @desc    Upload evidence
// @route   POST /api/evidence/upload
// @access  Private (Officer, Admin)
exports.uploadEvidence = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { caseNumber, title, description, category, location, collectionDate, tags } = req.body;

    // Upload to IPFS
    const ipfsResult = await ipfsService.uploadToPinata(
      req.file.buffer,
      req.file.originalname,
      {
        caseNumber,
        uploadedBy: req.user.email,
        uploadDate: new Date().toISOString()
      }
    );

    // Get next blockchain evidence ID
    const blockchainEvidenceId = await blockchainService.getEvidenceCount();

    // Add to blockchain
    const blockchainResult = await blockchainService.addEvidence(
      ipfsResult.ipfsHash,
      blockchainEvidenceId
    );

    // Create evidence record in database
    const evidence = await Evidence.create({
      caseNumber,
      title,
      description,
      category,
      ipfsHash: ipfsResult.ipfsHash,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      blockchainTxHash: blockchainResult.transactionHash,
      blockchainEvidenceId,
      uploadedBy: req.user._id,
      currentOwner: req.user._id,
      location,
      collectionDate,
      tags: tags ? JSON.parse(tags) : []
    });

    // Log audit trail
    await auditService.logAction({
      evidenceId: evidence._id,
      action: 'created',
      performedBy: req.user._id,
      blockchainTxHash: blockchainResult.transactionHash,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      details: `Evidence uploaded: ${title}`
    });

    logger.info(`Evidence uploaded: ${evidence._id}`);

    res.status(201).json({
      success: true,
      message: 'Evidence uploaded successfully',
      data: {
        evidence,
        ipfsUrl: ipfsService.getGatewayUrl(ipfsResult.ipfsHash),
        blockchainTx: blockchainResult.transactionHash
      }
    });
  } catch (error) {
    logger.error(`Upload evidence error: ${error.message}`);
    next(error);
  }
};

// @desc    Get evidence by ID
// @route   GET /api/evidence/:id
// @access  Private
exports.getEvidenceById = async (req, res, next) => {
  try {
    const evidence = await Evidence.findById(req.params.id)
      .populate('uploadedBy', 'name email role badgeNumber')
      .populate('currentOwner', 'name email role badgeNumber');

    if (!evidence) {
      return res.status(404).json({
        success: false,
        message: 'Evidence not found'
      });
    }

    // Check access permission
    const hasAccess = 
      req.user.role === 'admin' ||
      evidence.uploadedBy._id.toString() === req.user._id.toString() ||
      evidence.currentOwner._id.toString() === req.user._id.toString();

    if (!hasAccess) {
      // Check if user has approved access request
      const accessRequest = await AccessRequest.findOne({
        evidenceId: evidence._id,
        requestedBy: req.user._id,
        status: 'approved'
      });

      if (!accessRequest) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Request access to view this evidence.'
        });
      }
    }

    // Log view action
    await auditService.logAction({
      evidenceId: evidence._id,
      action: 'viewed',
      performedBy: req.user._id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.status(200).json({
      success: true,
      data: {
        evidence,
        ipfsUrl: ipfsService.getGatewayUrl(evidence.ipfsHash)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's evidence
// @route   GET /api/evidence/user/:id
// @access  Private
exports.getUserEvidence = async (req, res, next) => {
  try {
    const userId = req.params.id;

    // Only allow users to view their own evidence unless admin
    if (req.user.role !== 'admin' && userId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const evidence = await Evidence.find({
      $or: [
        { uploadedBy: userId },
        { currentOwner: userId }
      ]
    })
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

// @desc    Transfer evidence ownership
// @route   POST /api/evidence/transfer
// @access  Private (Owner, Admin)
exports.transferEvidence = async (req, res, next) => {
  try {
    const { evidenceId, toUserId, reason } = req.body;

    const evidence = await Evidence.findById(evidenceId);
    if (!evidence) {
      return res.status(404).json({
        success: false,
        message: 'Evidence not found'
      });
    }

    // Check if user is owner or admin
    if (
      req.user.role !== 'admin' &&
      evidence.currentOwner.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Only the owner or admin can transfer evidence'
      });
    }

    const toUser = await User.findById(toUserId);
    if (!toUser) {
      return res.status(404).json({
        success: false,
        message: 'Target user not found'
      });
    }

    // Transfer on blockchain (if wallet addresses are available)
    let blockchainTxHash;
    if (toUser.walletAddress) {
      const blockchainResult = await blockchainService.transferOwnership(
        evidence.blockchainEvidenceId,
        toUser.walletAddress
      );
      blockchainTxHash = blockchainResult.transactionHash;
    }

    // Update evidence owner
    const previousOwner = evidence.currentOwner;
    evidence.currentOwner = toUserId;
    await evidence.save();

    // Log audit trail
    await auditService.logAction({
      evidenceId: evidence._id,
      action: 'transferred',
      performedBy: req.user._id,
      fromUser: previousOwner,
      toUser: toUserId,
      blockchainTxHash,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      details: reason
    });

    logger.info(`Evidence transferred: ${evidenceId} to ${toUserId}`);

    res.status(200).json({
      success: true,
      message: 'Evidence transferred successfully',
      data: {
        evidence,
        blockchainTx: blockchainTxHash
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Request access to evidence
// @route   POST /api/evidence/request-access
// @access  Private
exports.requestAccess = async (req, res, next) => {
  try {
    const { evidenceId, reason } = req.body;

    const evidence = await Evidence.findById(evidenceId);
    if (!evidence) {
      return res.status(404).json({
        success: false,
        message: 'Evidence not found'
      });
    }

    // Check if already has access
    if (
      evidence.uploadedBy.toString() === req.user._id.toString() ||
      evidence.currentOwner.toString() === req.user._id.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: 'You already have access to this evidence'
      });
    }

    // Check if request already exists
    const existingRequest = await AccessRequest.findOne({
      evidenceId,
      requestedBy: req.user._id,
      status: 'pending'
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'Access request already pending'
      });
    }

    // Create access request
    const accessRequest = await AccessRequest.create({
      evidenceId,
      requestedBy: req.user._id,
      reason
    });

    logger.info(`Access request created: ${accessRequest._id}`);

    res.status(201).json({
      success: true,
      message: 'Access request submitted successfully',
      data: accessRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get audit trail for evidence
// @route   GET /api/evidence/audit/:id
// @access  Private
exports.getAuditTrail = async (req, res, next) => {
  try {
    const evidenceId = req.params.id;

    const evidence = await Evidence.findById(evidenceId);
    if (!evidence) {
      return res.status(404).json({
        success: false,
        message: 'Evidence not found'
      });
    }

    // Check access permission
    if (
      req.user.role !== 'admin' &&
      evidence.uploadedBy.toString() !== req.user._id.toString() &&
      evidence.currentOwner.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const auditTrail = await auditService.getEvidenceAuditTrail(evidenceId);

    res.status(200).json({
      success: true,
      count: auditTrail.length,
      data: auditTrail
    });
  } catch (error) {
    next(error);
  }
};
