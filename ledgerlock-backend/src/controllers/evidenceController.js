// const Evidence = require('../models/Evidence');
// const AccessRequest = require('../models/AccessRequest');
// const User = require('../models/User');
// const ipfsService = require('../services/ipfsService');
// const blockchainService = require('../services/blockchainService');
// const auditService = require('../services/auditService');
// const logger = require('../utils/logger');

// // @desc    Upload evidence
// // @route   POST /api/evidence/upload
// // @access  Private (Officer, Admin)
// exports.uploadEvidence = async (req, res, next) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: 'No file uploaded'
//       });
//     }

//     const { caseNumber, title, description, category, location, collectionDate, tags } = req.body;

//     // Upload to IPFS
//     const ipfsResult = await ipfsService.uploadToPinata(
//       req.file.buffer,
//       req.file.originalname,
//       {
//         caseNumber,
//         uploadedBy: req.user.email,
//         uploadDate: new Date().toISOString()
//       }
//     );

//     // Get next blockchain evidence ID
//     const blockchainEvidenceId = await blockchainService.getEvidenceCount();

//     // Add to blockchain
//     const blockchainResult = await blockchainService.addEvidence(
//       ipfsResult.ipfsHash,
//       blockchainEvidenceId
//     );

//     // Create evidence record in database
//     const evidence = await Evidence.create({
//       caseNumber,
//       title,
//       description,
//       category,
//       ipfsHash: ipfsResult.ipfsHash,
//       fileName: req.file.originalname,
//       fileSize: req.file.size,
//       mimeType: req.file.mimetype,
//       blockchainTxHash: blockchainResult.transactionHash,
//       blockchainEvidenceId,
//       uploadedBy: req.user._id,
//       currentOwner: req.user._id,
//       location,
//       collectionDate,
//       tags: tags ? JSON.parse(tags) : []
//     });

//     // Log audit trail
//     await auditService.logAction({
//       evidenceId: evidence._id,
//       action: 'created',
//       performedBy: req.user._id,
//       blockchainTxHash: blockchainResult.transactionHash,
//       ipAddress: req.ip,
//       userAgent: req.get('user-agent'),
//       details: `Evidence uploaded: ${title}`
//     });

//     logger.info(`Evidence uploaded: ${evidence._id}`);

//     res.status(201).json({
//       success: true,
//       message: 'Evidence uploaded successfully',
//       data: {
//         evidence,
//         ipfsUrl: ipfsService.getGatewayUrl(ipfsResult.ipfsHash),
//         blockchainTx: blockchainResult.transactionHash
//       }
//     });
//   } catch (error) {
//     logger.error(`Upload evidence error: ${error.message}`);
//     next(error);
//   }
// };

// // @desc    Get evidence by ID
// // @route   GET /api/evidence/:id
// // @access  Private
// exports.getEvidenceById = async (req, res, next) => {
//   try {
//     const evidence = await Evidence.findById(req.params.id)
//       .populate('uploadedBy', 'name email role badgeNumber')
//       .populate('currentOwner', 'name email role badgeNumber');

//     if (!evidence) {
//       return res.status(404).json({
//         success: false,
//         message: 'Evidence not found'
//       });
//     }

//     // Check access permission
//     const hasAccess = 
//       req.user.role === 'admin' ||
//       evidence.uploadedBy._id.toString() === req.user._id.toString() ||
//       evidence.currentOwner._id.toString() === req.user._id.toString();

//     if (!hasAccess) {
//       // Check if user has approved access request
//       const accessRequest = await AccessRequest.findOne({
//         evidenceId: evidence._id,
//         requestedBy: req.user._id,
//         status: 'approved'
//       });

//       if (!accessRequest) {
//         return res.status(403).json({
//           success: false,
//           message: 'Access denied. Request access to view this evidence.'
//         });
//       }
//     }

//     // Log view action
//     await auditService.logAction({
//       evidenceId: evidence._id,
//       action: 'viewed',
//       performedBy: req.user._id,
//       ipAddress: req.ip,
//       userAgent: req.get('user-agent')
//     });

//     res.status(200).json({
//       success: true,
//       data: {
//         evidence,
//         ipfsUrl: ipfsService.getGatewayUrl(evidence.ipfsHash)
//       }
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Get user's evidence
// // @route   GET /api/evidence/user/:id
// // @access  Private
// exports.getUserEvidence = async (req, res, next) => {
//   try {
//     const userId = req.params.id;

//     // Only allow users to view their own evidence unless admin
//     if (req.user.role !== 'admin' && userId !== req.user._id.toString()) {
//       return res.status(403).json({
//         success: false,
//         message: 'Access denied'
//       });
//     }

//     const evidence = await Evidence.find({
//       $or: [
//         { uploadedBy: userId },
//         { currentOwner: userId }
//       ]
//     })
//       .populate('uploadedBy', 'name email role')
//       .populate('currentOwner', 'name email role')
//       .sort({ createdAt: -1 });

//     res.status(200).json({
//       success: true,
//       count: evidence.length,
//       data: evidence
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Transfer evidence ownership
// // @route   POST /api/evidence/transfer
// // @access  Private (Owner, Admin)
// exports.transferEvidence = async (req, res, next) => {
//   try {
//     const { evidenceId, toUserId, reason } = req.body;

//     const evidence = await Evidence.findById(evidenceId);
//     if (!evidence) {
//       return res.status(404).json({
//         success: false,
//         message: 'Evidence not found'
//       });
//     }

//     // Check if user is owner or admin
//     if (
//       req.user.role !== 'admin' &&
//       evidence.currentOwner.toString() !== req.user._id.toString()
//     ) {
//       return res.status(403).json({
//         success: false,
//         message: 'Only the owner or admin can transfer evidence'
//       });
//     }

//     const toUser = await User.findById(toUserId);
//     if (!toUser) {
//       return res.status(404).json({
//         success: false,
//         message: 'Target user not found'
//       });
//     }

//     // Transfer on blockchain (if wallet addresses are available)
//     let blockchainTxHash;
//     if (toUser.walletAddress) {
//       const blockchainResult = await blockchainService.transferOwnership(
//         evidence.blockchainEvidenceId,
//         toUser.walletAddress
//       );
//       blockchainTxHash = blockchainResult.transactionHash;
//     }

//     // Update evidence owner
//     const previousOwner = evidence.currentOwner;
//     evidence.currentOwner = toUserId;
//     await evidence.save();

//     // Log audit trail
//     await auditService.logAction({
//       evidenceId: evidence._id,
//       action: 'transferred',
//       performedBy: req.user._id,
//       fromUser: previousOwner,
//       toUser: toUserId,
//       blockchainTxHash,
//       ipAddress: req.ip,
//       userAgent: req.get('user-agent'),
//       details: reason
//     });

//     logger.info(`Evidence transferred: ${evidenceId} to ${toUserId}`);

//     res.status(200).json({
//       success: true,
//       message: 'Evidence transferred successfully',
//       data: {
//         evidence,
//         blockchainTx: blockchainTxHash
//       }
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Request access to evidence
// // @route   POST /api/evidence/request-access
// // @access  Private
// exports.requestAccess = async (req, res, next) => {
//   try {
//     const { evidenceId, reason } = req.body;

//     const evidence = await Evidence.findById(evidenceId);
//     if (!evidence) {
//       return res.status(404).json({
//         success: false,
//         message: 'Evidence not found'
//       });
//     }

//     // Check if already has access
//     if (
//       evidence.uploadedBy.toString() === req.user._id.toString() ||
//       evidence.currentOwner.toString() === req.user._id.toString()
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: 'You already have access to this evidence'
//       });
//     }

//     // Check if request already exists
//     const existingRequest = await AccessRequest.findOne({
//       evidenceId,
//       requestedBy: req.user._id,
//       status: 'pending'
//     });

//     if (existingRequest) {
//       return res.status(400).json({
//         success: false,
//         message: 'Access request already pending'
//       });
//     }

//     // Create access request
//     const accessRequest = await AccessRequest.create({
//       evidenceId,
//       requestedBy: req.user._id,
//       reason
//     });

//     logger.info(`Access request created: ${accessRequest._id}`);

//     res.status(201).json({
//       success: true,
//       message: 'Access request submitted successfully',
//       data: accessRequest
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Get audit trail for evidence
// // @route   GET /api/evidence/audit/:id
// // @access  Private
// exports.getAuditTrail = async (req, res, next) => {
//   try {
//     const evidenceId = req.params.id;

//     const evidence = await Evidence.findById(evidenceId);
//     if (!evidence) {
//       return res.status(404).json({
//         success: false,
//         message: 'Evidence not found'
//       });
//     }

//     // Check access permission
//     if (
//       req.user.role !== 'admin' &&
//       evidence.uploadedBy.toString() !== req.user._id.toString() &&
//       evidence.currentOwner.toString() !== req.user._id.toString()
//     ) {
//       return res.status(403).json({
//         success: false,
//         message: 'Access denied'
//       });
//     }

//     const auditTrail = await auditService.getEvidenceAuditTrail(evidenceId);

//     res.status(200).json({
//       success: true,
//       count: auditTrail.length,
//       data: auditTrail
//     });
//   } catch (error) {
//     next(error);
//   }
// };


const Evidence = require('../models/Evidence');
const AccessRequest = require('../models/AccessRequest');
const User = require('../models/User');
const ipfsService = require('../services/ipfsService');
const blockchainService = require('../services/blockchainService');
const auditService = require('../services/auditService');
const logger = require('../utils/logger');
const axios = require('axios'); // for download
const Case = require('../models/Case');
const AuditTrail = require('../models/AuditTrail');

// @desc    Upload evidence
// @route   POST /api/evidence/upload
// @access  Private (Officer, Admin)
exports.uploadEvidence = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const {
      caseNumber,
      title,
      description,
      // category,  // ❌ remove this, we compute it from MIME
      location,
      collectionDate,
      tags,
      clientName, // optional if sent from frontend
    } = req.body;

    // Derive category from MIME type
    const mime = req.file.mimetype || '';

    let category = 'document';
    if (mime.startsWith('image/')) {
      category = 'image';
    } else if (mime.startsWith('video/')) {
      category = 'video';
    } else if (mime.startsWith('audio/')) {
      category = 'audio';
    } else if (
      mime === 'application/zip' ||
      mime === 'application/x-zip-compressed' ||
      mime === 'application/x-7z-compressed'
    ) {
      category = 'archive';
    }

    // Ensure case exists or create one
    let caseDoc = await Case.findOne({ caseNumber });
    if (!caseDoc) {
      caseDoc = await Case.create({
        caseNumber,
        clientName: clientName || 'Unknown',
        lead: req.user._id,     // uploader is lead by default
        team: [],               // admin can add viewers later
      });
    }

    // Upload to IPFS
    const ipfsResult = await ipfsService.uploadToPinata(
      req.file.buffer,
      req.file.originalname,
      {
        caseNumber,
        uploadedBy: req.user.email,
        uploadDate: new Date().toISOString(),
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
      caseId: caseDoc._id,
      caseNumber,
      title,
      description,
      category, // ✅ from MIME type, not from body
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
      tags: tags ? JSON.parse(tags) : [],
    });

    // Log audit trail: created (Uploaded)
    await auditService.logAction({
      evidenceId: evidence._id,
      action: 'created',
      performedBy: req.user._id,
      blockchainTxHash: blockchainResult.transactionHash,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      details: `Evidence uploaded: ${title}`,
    });

    // Log audit trail: verified on blockchain
    await auditService.logAction({
      evidenceId: evidence._id,
      action: 'verified',
      performedBy: req.user._id,
      blockchainTxHash: blockchainResult.transactionHash,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      details: `Evidence verified on blockchain (tx: ${blockchainResult.transactionHash})`,
    });

    logger.info(`Evidence uploaded: ${evidence._id}`);

    res.status(201).json({
      success: true,
      message: 'Evidence uploaded successfully',
      data: {
        evidence,
        ipfsUrl: ipfsService.getGatewayUrl(ipfsResult.ipfsHash),
        blockchainTx: blockchainResult.transactionHash,
      },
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
        message: 'Evidence not found',
      });
    }

    // Check access permission
    // Check access permission
let hasAccess =
  req.user.role === 'admin' ||
  evidence.uploadedBy._id.toString() === req.user._id.toString() ||
  evidence.currentOwner._id.toString() === req.user._id.toString();

// If not, check case team membership
if (!hasAccess && evidence.caseId) {
  const caseDoc = await Case.findById(evidence.caseId).select('lead team');
  if (caseDoc) {
    const userId = req.user._id.toString();
    const inCaseTeam =
      caseDoc.lead.toString() === userId ||
      caseDoc.team.some((u) => u.toString() === userId);
    if (inCaseTeam) {
      hasAccess = true;
    }
  }
}

// If still no access, fall back to AccessRequest
if (!hasAccess) {
  const accessRequest = await AccessRequest.findOne({
    evidenceId: evidence._id,
    requestedBy: req.user._id,
    status: 'approved',
  });

  if (!accessRequest) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Request access to view this evidence.',
    });
  }
}

    // Log view action
    await auditService.logAction({
      evidenceId: evidence._id,
      action: 'viewed',
      performedBy: req.user._id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      details: `Evidence viewed by ${req.user.email}`,
    });

    res.status(200).json({
      success: true,
      data: {
        evidence,
        ipfsUrl: ipfsService.getGatewayUrl(evidence.ipfsHash),
      },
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
        message: 'Access denied',
      });
    }

    const evidence = await Evidence.find({
      $or: [{ uploadedBy: userId }, { currentOwner: userId }],
    })
      .populate('uploadedBy', 'name email role')
      .populate('currentOwner', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: evidence.length,
      data: evidence,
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
        message: 'Evidence not found',
      });
    }

    // Check if user is owner or admin
    if (
      req.user.role !== 'admin' &&
      evidence.currentOwner.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Only the owner or admin can transfer evidence',
      });
    }

    const toUser = await User.findById(toUserId);
    if (!toUser) {
      return res.status(404).json({
        success: false,
        message: 'Target user not found',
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
      details: reason,
    });

    logger.info(`Evidence transferred: ${evidenceId} to ${toUserId}`);

    res.status(200).json({
      success: true,
      message: 'Evidence transferred successfully',
      data: {
        evidence,
        blockchainTx: blockchainTxHash,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllAuditTrail = async (req, res, next) => {
  try {
    const logs = await AuditTrail.find()
      .sort({ createdAt: -1 })
      .limit(1000)
      .populate('evidenceId', 'caseNumber title')
      .populate('performedBy', 'name email');

    res.status(200).json({
      success: true,
      data: logs,
    });
  } catch (err) {
    next(err);
  }
};

exports.exportAuditTrail = async (req, res, next) => {
  try {
    const logs = await AuditTrail.find()
      .sort({ createdAt: -1 })
      .limit(1000)
      .populate('evidenceId', 'caseNumber title')
      .populate('performedBy', 'name email');

    const rows = logs.map((log) => ({
      timestamp: log.createdAt.toISOString(),
      action: log.action,
      caseNumber: log.evidenceId?.caseNumber || '',
      title: log.evidenceId?.title || '',
      performedBy: log.performedBy?.name || log.performedBy?.email || '',
      ip: log.metadata?.ip || '',
    }));

    const header = 'timestamp,action,caseNumber,title,performedBy,ip';
    const csv =
      header +
      '\n' +
      rows
        .map((r) =>
          [
            r.timestamp,
            r.action,
            r.caseNumber,
            r.title,
            r.performedBy,
            r.ip,
          ]
            .map((v) =>
              String(v).match(/,|"/)
                ? `"${String(v).replace(/"/g, '""')}"`
                : v
            )
            .join(',')
        )
        .join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="audit-trail.csv"'
    );
    res.status(200).send(csv);
  } catch (err) {
    next(err);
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
        message: 'Evidence not found',
      });
    }

    // Check if already has access
    if (
      evidence.uploadedBy.toString() === req.user._id.toString() ||
      evidence.currentOwner.toString() === req.user._id.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: 'You already have access to this evidence',
      });
    }

    // Check if request already exists
    const existingRequest = await AccessRequest.findOne({
      evidenceId,
      requestedBy: req.user._id,
      status: 'pending',
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'Access request already pending',
      });
    }

    // Create access request
    const accessRequest = await AccessRequest.create({
      evidenceId,
      requestedBy: req.user._id,
      reason,
    });

    logger.info(`Access request created: ${accessRequest._id}`);

    res.status(201).json({
      success: true,
      message: 'Access request submitted successfully',
      data: accessRequest,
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
        message: 'Evidence not found',
      });
    }

    const userId = req.user._id.toString();

    // Base access: admin, uploader, current owner
    let hasAccess =
      req.user.role === 'admin' ||
      evidence.uploadedBy.toString() === userId ||
      evidence.currentOwner.toString() === userId;

    // Case-team access (lead or team member)
    if (!hasAccess && evidence.caseId) {
      const caseDoc = await Case.findById(evidence.caseId).select('lead team');
      if (caseDoc) {
        const inCaseTeam =
          caseDoc.lead.toString() === userId ||
          caseDoc.team.some((u) => u.toString() === userId);
        if (inCaseTeam) {
          hasAccess = true;
        }
      }
    }

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    const auditTrail = await auditService.getEvidenceAuditTrail(evidenceId);

    res.status(200).json({
      success: true,
      count: auditTrail.length,
      data: auditTrail,
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Download evidence file (logs downloaded)
// @route   GET /api/evidence/download/:id
// @access  Private (must be in case team or lead/admin)
exports.downloadEvidence = async (req, res, next) => {
  try {
    // Load evidence with its case
    const evidence = await Evidence.findById(req.params.id).populate('caseId');
    if (!evidence) {
      return res.status(404).json({
        success: false,
        message: 'Evidence not found',
      });
    }

    // Case-based access control
    const caseDoc = evidence.caseId;
    const userId = req.user._id;

    let isAllowed = false;

    if (req.user.role === 'admin') {
      isAllowed = true;
    } else if (caseDoc) {
      isAllowed =
        caseDoc.lead.toString() === userId.toString() ||
        caseDoc.team.some((u) => u.toString() === userId.toString());
    }

    if (!isAllowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to download this evidence',
      });
    }

    // Fetch file from IPFS
    const ipfsUrl = ipfsService.getGatewayUrl(evidence.ipfsHash);
    const response = await axios.get(ipfsUrl, { responseType: 'stream' });

    // Log download action
    await auditService.logAction({
      evidenceId: evidence._id,
      action: 'downloaded',
      performedBy: req.user._id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      details: `Evidence downloaded by ${req.user.email}`,
    });

    // Set headers and stream file
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(
        evidence.fileName || 'evidence-file'
      )}"`
    );
    res.setHeader('Content-Type', evidence.mimeType || 'application/octet-stream');

    response.data.pipe(res);
  } catch (error) {
    next(error);
  }
};


// @desc Get viewer dashboard stats
// @route GET /api/evidence/viewer/stats
// @access Private (investigator/viewer)
exports.getViewerStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const totalEvidence = await Evidence.countDocuments({
      currentOwner: userId,
    });

    const assignedEvidence = await Evidence.countDocuments({
      $or: [
        { currentOwner: userId },
        { accessRequests: { $elemMatch: { user: userId, status: 'approved' } } },
      ],
    });

    const pendingReview = await Evidence.countDocuments({
      currentOwner: userId,
      status: { $ne: 'VERIFIED' },
    });

    const storageAgg = await Evidence.aggregate([
      { $match: { currentOwner: userId } },
      { $group: { _id: null, total: { $sum: { $ifNull: ['$fileSize', 0] } } } },
    ]);
    const storageUsedGB =
      Math.round(((storageAgg[0]?.total || 0) / (1024 ** 3)) * 10) / 10;

    res.status(200).json({
      success: true,
      data: {
        totalEvidence,
        assignedEvidence,
        pendingReview,
        storageUsedGB,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getViewerRecent = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const items = await Evidence.find({
      $or: [
        { currentOwner: userId },
        { accessRequests: { $elemMatch: { user: userId, status: 'approved' } } },
      ],
    })
      .populate('currentOwner', 'name')
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.status(200).json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
};

// @desc Get assigned cases for viewer
// @route GET /api/evidence/viewer/cases
// @access Private (investigator/viewer)
exports.getViewerCases = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get unique cases assigned to this viewer
    const cases = await Evidence.aggregate([
      {
        $match: {
          $or: [
            { currentOwner: userId },
            { accessRequests: { $elemMatch: { user: userId, status: 'approved' } } }
          ]
        }
      },
      {
        $group: {
          _id: '$caseNumber',
          clientName: { $first: '$clientName' },
          status: { $first: '$status' },
          assignedAt: { $first: '$createdAt' },
          evidenceCount: { $sum: 1 }
        }
      },
      { $sort: { assignedAt: -1 } }
    ]);

    const formatted = cases.map(c => ({
      _id: c._id,
      caseNumber: c._id,
      clientName: c.clientName || 'Unknown',
      status: c.status || 'PENDING',
      assignedAt: c.assignedAt,
      evidenceCount: c.evidenceCount
    }));

    res.status(200).json({
      success: true,
      data: formatted
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all evidence under a case for viewer
// @route GET /api/evidence/viewer/case/:caseId
// @access Private (investigator/viewer)
exports.getViewerCaseEvidence = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { caseId } = req.params;

    const evidences = await Evidence.find({
      caseNumber: caseId,
      $or: [
        { currentOwner: userId },
        { accessRequests: { $elemMatch: { user: userId, status: 'approved' } } }
      ]
    })
    .select('title category status fileSize ipfsHash blockchainHash uploadedAt createdAt')
    .lean();

    res.status(200).json({
      success: true,
      data: evidences
    });
  } catch (error) {
    next(error);
  }
};

