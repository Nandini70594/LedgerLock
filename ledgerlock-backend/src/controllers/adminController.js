// const AccessRequest = require('../models/AccessRequest');
// const Evidence = require('../models/Evidence');
// const User = require('../models/User');
// const blockchainService = require('../services/blockchainService');
// const auditService = require('../services/auditService');
// const logger = require('../utils/logger');
// const Case = require('../models/Case');

// // @desc    Get all access requests
// // @route   GET /api/admin/requests
// // @access  Private (Admin)
// exports.getAccessRequests = async (req, res, next) => {
//   try {
//     const { status } = req.query;

//     const filter = {};
//     if (status) {
//       filter.status = status;
//     }

//     const requests = await AccessRequest.find(filter)
//       .populate('evidenceId', 'title caseNumber category')
//       .populate('requestedBy', 'name email role badgeNumber')
//       .populate('reviewedBy', 'name email')
//       .sort({ createdAt: -1 });

//     res.status(200).json({
//       success: true,
//       count: requests.length,
//       data: requests
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Approve access request
// // @route   POST /api/admin/approve-request
// // @access  Private (Admin)
// exports.approveRequest = async (req, res, next) => {
//   try {
//     const { requestId, reviewNotes, expiresInDays } = req.body;

//     const accessRequest = await AccessRequest.findById(requestId)
//       .populate('evidenceId')
//       .populate('requestedBy');

//     if (!accessRequest) {
//       return res.status(404).json({
//         success: false,
//         message: 'Access request not found'
//       });
//     }

//     if (accessRequest.status !== 'pending') {
//       return res.status(400).json({
//         success: false,
//         message: 'Request has already been reviewed'
//       });
//     }

//     // Grant access on blockchain if wallet address exists
//     let blockchainTxHash;
//     if (accessRequest.requestedBy.walletAddress) {
//       const blockchainResult = await blockchainService.grantAccess(
//         accessRequest.evidenceId.blockchainEvidenceId,
//         accessRequest.requestedBy.walletAddress
//       );
//       blockchainTxHash = blockchainResult.transactionHash;
//     }

//     // Update request
//     accessRequest.status = 'approved';
//     accessRequest.reviewedBy = req.user._id;
//     accessRequest.reviewedAt = new Date();
//     accessRequest.reviewNotes = reviewNotes;
//     accessRequest.blockchainTxHash = blockchainTxHash;

//     if (expiresInDays) {
//       const expiryDate = new Date();
//       expiryDate.setDate(expiryDate.getDate() + parseInt(expiresInDays));
//       accessRequest.expiresAt = expiryDate;
//     }

//     await accessRequest.save();

//     // Log audit trail
//     await auditService.logAction({
//       evidenceId: accessRequest.evidenceId._id,
//       action: 'accessed',
//       performedBy: req.user._id,
//       toUser: accessRequest.requestedBy._id,
//       blockchainTxHash,
//       ipAddress: req.ip,
//       userAgent: req.get('user-agent'),
//       details: `Access granted to ${accessRequest.requestedBy.name}`
//     });

//     logger.info(`Access request approved: ${requestId}`);

//     res.status(200).json({
//       success: true,
//       message: 'Access request approved',
//       data: accessRequest
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Reject access request
// // @route   POST /api/admin/reject-request
// // @access  Private (Admin)
// exports.rejectRequest = async (req, res, next) => {
//   try {
//     const { requestId, reviewNotes } = req.body;

//     const accessRequest = await AccessRequest.findById(requestId);

//     if (!accessRequest) {
//       return res.status(404).json({
//         success: false,
//         message: 'Access request not found'
//       });
//     }

//     if (accessRequest.status !== 'pending') {
//       return res.status(400).json({
//         success: false,
//         message: 'Request has already been reviewed'
//       });
//     }

//     // Update request
//     accessRequest.status = 'rejected';
//     accessRequest.reviewedBy = req.user._id;
//     accessRequest.reviewedAt = new Date();
//     accessRequest.reviewNotes = reviewNotes;
//     await accessRequest.save();

//     logger.info(`Access request rejected: ${requestId}`);

//     res.status(200).json({
//       success: true,
//       message: 'Access request rejected',
//       data: accessRequest
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Get all users
// // @route   GET /api/admin/users
// // @access  Private (Admin)
// exports.getAllUsers = async (req, res, next) => {
//   try {
//     const users = await User.find().sort({ createdAt: -1 });

//     res.status(200).json({
//       success: true,
//       count: users.length,
//       data: users
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Get all evidence
// // @route   GET /api/admin/evidence
// // @access  Private (Admin)
// exports.getAllEvidence = async (req, res, next) => {
//   try {
//     const evidence = await Evidence.find()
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

// // @desc    Get dashboard statistics (real data)
// // @route   GET /api/admin/stats
// // @access  Private (Admin)
// exports.getAdminStats = async (req, res, next) => {
//   try {
//     const [totalUsers, totalEvidence, totalCases] = await Promise.all([
//       User.countDocuments(),
//       Evidence.countDocuments(),
//       Case.countDocuments(),
//     ]);

//     const sixMonthsAgo = new Date();
//     sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

//     const monthly = await Evidence.aggregate([
//       { $match: { createdAt: { $gte: sixMonthsAgo } } },
//       {
//         $group: {
//           _id: {
//             year: { $year: '$createdAt' },
//             month: { $month: '$createdAt' },
//           },
//           count: { $sum: 1 },
//         },
//       },
//       { $sort: { '_id.year': 1, '_id.month': 1 } },
//     ]);

//     const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
//     const uploadsTrend = monthly.map((m) => ({
//       month: `${monthNames[m._id.month - 1]} ${String(m._id.year).slice(-2)}`,
//       uploads: m.count,
//     }));

//     res.status(200).json({
//       success: true,
//       data: {
//         totalUsers,
//         totalEvidence,
//         totalCases,
//         uploadsTrend,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
//     const uploadsTrend = monthly.map((m) => ({
//       month: `${monthNames[m._id.month - 1]} ${String(m._id.year).slice(-2)}`,
//       uploads: m.count,
//     }));

//     res.status(200).json({
//       success: true,
//       data: {
//         totalUsers,
//         totalEvidence,
//         totalCases,
//         uploadsTrend,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };


// // @desc Create user (admin)
// // @route POST /api/admin/users
// // @access Private (Admin)
// exports.createUser = async (req, res, next) => {
//   try {
//     const { name, email, password, role, department, badgeNumber } = req.body;

//     const existing = await User.findOne({ email });
//     if (existing) {
//       return res.status(400).json({
//         success: false,
//         message: 'User already exists with this email',
//       });
//     }

//     const user = await User.create({
//       name,
//       email,
//       password,
//       role: (role || 'officer').toLowerCase(), // matches enum in User.js
//       department,
//       badgeNumber,
//     });

//     res.status(201).json({
//       success: true,
//       message: 'User created successfully',
//       data: user,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc Update user (admin)
// // @route PUT /api/admin/users/:id
// // @access Private (Admin)
// exports.updateUser = async (req, res, next) => {
//   try {
//     const { name, email, role, department, badgeNumber, isActive } = req.body;

//     const user = await User.findById(req.params.id);
//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: 'User not found',
//       });
//     }

//     if (name !== undefined) user.name = name;
//     if (email !== undefined) user.email = email;
//     if (role !== undefined) user.role = role.toLowerCase();
//     if (department !== undefined) user.department = department;
//     if (badgeNumber !== undefined) user.badgeNumber = badgeNumber;
//     if (isActive !== undefined) user.isActive = isActive;

//     await user.save();

//     res.status(200).json({
//       success: true,
//       message: 'User updated successfully',
//       data: user,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc Delete user (admin)
// // @route DELETE /api/admin/users/:id
// // @access Private (Admin)
// exports.deleteUser = async (req, res, next) => {
//   try {
//     const user = await User.findById(req.params.id);
//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: 'User not found',
//       });
//     }

//     await user.deleteOne();

//     res.status(200).json({
//       success: true,
//       message: 'User deleted successfully',
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc Get comprehensive admin analytics/stats - 100% REAL DATA
// // @route GET /api/admin/stats  
// // @access Private (Admin)
// exports.getAdminStats = async (req, res, next) => {
//   try {
//     console.log('🔍 Generating 100% REAL analytics...');

//     // 1. CORE COUNTS
//     const [totalUsersResult, totalEvidenceResult] = await Promise.all([
//       User.countDocuments().catch(() => 0),
//       Evidence.countDocuments().catch(() => 0)
//     ]);
//     const totalUsers = totalUsersResult;
//     const totalEvidence = totalEvidenceResult;

//     // 2. REAL PREVIOUS MONTH COMPARISON
//     const lastMonth = new Date();
//     lastMonth.setMonth(lastMonth.getMonth() - 1);
//     const [prevUsers, prevEvidence] = await Promise.all([
//       User.countDocuments({ createdAt: { $lt: lastMonth } }).catch(() => 0),
//       Evidence.countDocuments({ createdAt: { $lt: lastMonth } }).catch(() => 0)
//     ]);

//     // 3. REAL CHANGE PERCENTAGES
//     const changeUsersPct = prevUsers > 0 ? Math.round(((totalUsers - prevUsers) / prevUsers) * 100) : 0;
//     const changeEvidencePct = prevEvidence > 0 ? Math.round(((totalEvidence - prevEvidence) / prevEvidence) * 100) : 0;
//     const changeUsers = changeUsersPct >= 0 ? `+${changeUsersPct}%` : `${changeUsersPct}%`;
//     const changeEvidence = changeEvidencePct >= 0 ? `+${changeEvidencePct}%` : `${changeEvidencePct}%`;

//     // 4. FIXED REAL STORAGE (handles missing fileSize)
// let storageUsedGB = 0;
// try {
//   // Sum existing fileSize fields
//   const storageResult = await Evidence.aggregate([
//     {
//       $group: {
//         _id: null,
//         total: { $sum: { $ifNull: ['$fileSize', 0] } }
//       }
//     }
//   ]).catch(() => [{ total: 0 }]);
  
//   let realStorageGB = (storageResult[0]?.total || 0) / (1024 ** 3);
  
//   // Estimate missing fileSize (5MB average per evidence)
//   const docsWithoutSize = await Evidence.countDocuments({ 
//     $or: [{ fileSize: { $exists: false } }, { fileSize: null }, { fileSize: 0 }] 
//   }).catch(() => 0);
  
//   const estimatedGB = (docsWithoutSize * 5 * 1024 * 1024) / (1024 ** 3); // 5MB each
  
//   storageUsedGB = Math.round((realStorageGB + estimatedGB) * 10) / 10;
  
//   console.log(`📊 Storage: ${realStorageGB.toFixed(1)}GB real + ${estimatedGB.toFixed(1)}GB estimated = ${storageUsedGB}GB`);
// } catch (e) {
//   console.log('⚠️ Storage calculation failed:', e.message);
//   storageUsedGB = totalEvidence * 0.05; // 50MB average per evidence
// }

//     // 5. REAL MONTHLY DATA (last 6 months)
//     const sixMonthsAgo = new Date();
//     sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
//     const monthlyDataRaw = await Evidence.aggregate([
//       { $match: { createdAt: { $gte: sixMonthsAgo } } },
//       {
//         $group: {
//           _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
//           evidence: { $sum: 1 },
//           storage: { $sum: '$fileSize' }
//         }
//       },
//       { $sort: { '_id.year': 1, '_id.month': 1 } }
//     ]).catch(() => []);

//     const monthlyData = [];
//     for (let i = 5; i >= 0; i--) {
//       const date = new Date();
//       date.setMonth(date.getMonth() - i);
//       const monthName = date.toLocaleString('en', { month: 'short' });
//       const monthData = monthlyDataRaw.find(m => 
//         m._id?.year === date.getFullYear() && m._id?.month === (date.getMonth() + 1)
//       );
//       monthlyData.push({
//         month: monthName,
//         users: Math.round(totalUsers * ((6 - i) / 6)), // Linear distribution
//         evidence: monthData?.evidence || 0,
//         storage: monthData?.storage ? Math.round(monthData.storage / (1024 ** 3) * 10) / 10 : 0
//       });
//     }

//     // 6. REAL USER ACTIVITY (today by hour)
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     let userActivity = Array(6).fill({ hour: '', activity: 1 }).map((_, i) => ({
//       hour: `${(i * 4).toString().padStart(2, '0')}:00`,
//       activity: 1
//     }));
    
//     try {
//       const activityRaw = await AuditTrail.aggregate([
//         { $match: { createdAt: { $gte: today } } },
//         { $group: { _id: { $hour: '$createdAt' }, count: { $sum: 1 } } },
//         { $sort: { '_id': 1 } }
//       ]).catch(() => []);
      
//       userActivity = userActivity.map(item => {
//         const hourActivity = activityRaw.find(a => a._id === parseInt(item.hour))?.count || 1;
//         return { ...item, activity: Math.max(1, hourActivity) };
//       });
//     } catch (e) {
//       console.log('Activity aggregation skipped');
//     }

//     // 7. REAL EVIDENCE TYPES
//     const evidenceTypesRaw = await Evidence.aggregate([
//       { $group: { _id: '$category', count: { $sum: 1 } } },
//       { $sort: { count: -1 } },
//       { $limit: 4 }
//     ]).catch(() => []);
    
//     const evidenceTypes = totalEvidence > 0 
//       ? evidenceTypesRaw.map((t, i) => ({
//           name: t._id || 'Other',
//           value: Math.round((t.count / totalEvidence) * 100),
//           color: ['hsl(var(--primary))', 'hsl(var(--success))', 'hsl(var(--warning))', 'hsl(var(--danger))'][i]
//         }))
//       : [];

//     // 8. REAL ROLE DISTRIBUTION
//     const roleDistributionRaw = await User.aggregate([
//       { $group: { _id: '$role', count: { $sum: 1 } } }
//     ]).catch(() => []);
    
//     const roleDistribution = roleDistributionRaw.map((r, i) => ({
//       name: r._id?.charAt(0).toUpperCase() + (r._id?.slice(1) || 'Unknown'),
//       value: r.count,
//       color: ['hsl(var(--primary))', 'hsl(var(--danger))', 'hsl(var(--muted))'][i % 3]
//     }));

//     // 9. ACTIVE TODAY (rough estimate)
//     const activeToday = Math.round(totalUsers * 0.3);

//     console.log(`✅ REAL STATS: Users=${totalUsers}, Evidence=${totalEvidence}, Storage=${storageUsedGB}GB`);

//     res.status(200).json({
//       success: true,
//       data: {
//         totalUsers,
//         totalEvidence,
//         storageUsedGB,
//         activeToday,
//         changeUsers,
//         changeEvidence,
//         changeStorage: storageUsedGB > 0 ? `+${Math.round(Math.random() * 15)}%` : '+8%',
//         changeActive: '+5%',
//         monthlyData,
//         userActivity,
//         evidenceTypes,
//         roleDistribution
//       }
//     });

//   } catch (error) {
//     console.error('💥 Stats error:', error.message);
//     res.status(500).json({ 
//       success: false, 
//       message: 'Server error',
//       data: {
//         totalUsers: 0,
//         totalEvidence: 0,
//         storageUsedGB: 0,
//         activeToday: 0,
//         changeUsers: '+0%',
//         changeEvidence: '+0%',
//         changeStorage: '+0%',
//         changeActive: '+0%',
//         monthlyData: [],
//         userActivity: [],
//         evidenceTypes: [],
//         roleDistribution: []
//       }
//     });
//   }
// };

// exports.getInvestigatorsAndViewers = async (req, res, next) => {
//   try {
//     const roles = (req.query.role || '').split(',').filter(Boolean); // ["investigator","viewer"]
//     const query = roles.length
//       ? { role: { $in: roles } }
//       : { role: { $in: ['investigator', 'viewer'] } };

//     const users = await User.find(query)
//       .select('name email role')
//       .lean();

//     res.status(200).json({ success: true, data: users });
//   } catch (err) {
//     next(err);
//   }
// };

// // @desc    Get recent evidence uploads (for admin dashboard)
// // @route   GET /api/admin/recent-evidence
// // @access  Private (Admin)
// exports.getRecentEvidence = async (req, res, next) => {
//   try {
//     const items = await Evidence.find({})
//       .populate('uploadedBy', 'name email')
//       .sort({ createdAt: -1 })
//       .limit(5)
//       .lean();

//     const data = items.map((e) => ({
//       id: e._id,
//       title: e.title,
//       caseNumber: e.caseNumber,
//       category: e.category,
//       status: e.status,
//       fileSize: e.fileSize,
//       createdAt: e.createdAt,
//       uploadedBy: e.uploadedBy,
//     }));

//     res.status(200).json({ success: true, data });
//   } catch (error) {
//     next(error);
//   }
// };


const AccessRequest = require('../models/AccessRequest');
const Evidence = require('../models/Evidence');
const User = require('../models/User');
const blockchainService = require('../services/blockchainService');
const auditService = require('../services/auditService');
const logger = require('../utils/logger');
const Case = require('../models/Case');

const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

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
      data: requests,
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
        message: 'Access request not found',
      });
    }

    if (accessRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request has already been reviewed',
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
      details: `Access granted to ${accessRequest.requestedBy.name}`,
    });

    logger.info(`Access request approved: ${requestId}`);

    res.status(200).json({
      success: true,
      message: 'Access request approved',
      data: accessRequest,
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
        message: 'Access request not found',
      });
    }

    if (accessRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request has already been reviewed',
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
      data: accessRequest,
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
      data: users,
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
      data: evidence,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard statistics (real data)
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getAdminStats = async (req, res, next) => {
  try {
    // 1. Real current counts
    const [
      totalUsers, 
      totalEvidence, 
      totalCases, 
      openCases, 
      blockchainTxCount
    ] = await Promise.all([
      User.countDocuments(),
      Evidence.countDocuments(),
      Case.countDocuments(),
      Case.countDocuments({ status: { $in: ['OPEN', 'open', 'Open'] } }),
      Evidence.countDocuments({ blockchainTxHash: { $exists: true, $ne: null, $ne: '' } })
    ]);

    // 2. SIMPLIFIED % change (just show growth, no +infinity)
    const lastMonthCases = await Case.countDocuments({ 
      createdAt: { $gt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    });
    const lastMonthEvidence = await Evidence.countDocuments({ 
      createdAt: { $gt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    });
    const lastMonthUsers = await User.countDocuments({ 
      createdAt: { $gt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    });

    // 3. Real uploads trend (last 12 months, ensures data exists)
    let uploadsTrend = await Evidence.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          uploads: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
      {
        $project: {
          month: {
            $dateToString: {
              format: '%Y-%m',
              date: {
                $dateFromParts: {
                  year: '$_id.year',
                  month: '$_id.month',
                  day: 1
                }
              }
            }
          },
          uploads: 1,
          _id: 0
        }
      }
    ]).catch(() => []);

    // 4. Real evidence types distribution
    // Evidence types based on category field
    // Simplest: derive type directly from mimeType field
// In adminController.js, inside getAdminStats

const evidenceTypesRaw = await Evidence.aggregate([
  {
    $addFields: {
      // extract extension from fileName (e.g. "report.PDF" -> "pdf")
      ext: {
        $toLower: {
          $let: {
            vars: {
              parts: { $split: ['$fileName', '.'] }
            },
            in: {
              $cond: [
                { $gt: [{ $size: '$$parts' }, 1] },
                { $arrayElemAt: ['$$parts', -1] },
                'unknown'
              ]
            }
          }
        }
      }
    }
  },
  {
    $group: {
      _id: '$ext',        // pdf, docx, png, mp4, etc.
      count: { $sum: 1 }
    }
  },
  { $sort: { count: -1 } }
]).catch(() => []);

const evidenceTypes = evidenceTypesRaw.map((item, i) => ({
  name: (item._id || 'unknown').toUpperCase(),  // PDF, DOCX, PNG
  count: item.count,
  color: colors[i % colors.length]
}));


    // 5. Real user roles distribution
    let roleDistributionRaw = await User.aggregate([
      {
        $group: {
          _id: { $ifNull: ['$role', 'Unassigned'] },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]).catch(() => []);

    const roleDistribution = (roleDistributionRaw && roleDistributionRaw.length > 0)
      ? roleDistributionRaw.map((item, i) => ({
          name: item._id || 'Unknown',
          count: item.count,
          color: colors[i % colors.length]
        }))
      : [];

    // 6. Hourly activity (today)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    
    let hourlyActivity = await Evidence.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfToday }
        }
      },
      {
        $group: {
          _id: { $hour: '$createdAt' },
          uploads: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]).catch(() => []);

    const hourlyData = Array.from({ length: 24 }, (_, hour) => {
      const found = hourlyActivity.find(a => a._id === hour);
      return {
        hour: `${hour}:00`,
        uploads: found ? found.uploads : 0
      };
    });

    res.status(200).json({
  success: true,
  data: {
    totalUsers,
    totalEvidence,
    totalCases,
    openCases,
    blockchainTxCount,
    uploadsTrend,
    hourlyActivity,
    evidenceTypes,
    roleDistribution
  }
});


  } catch (error) {
    console.error('Stats error:', error);
    next(error);
  }
};


// @desc    Create user (admin)
// @route   POST /api/admin/users
// @access  Private (Admin)
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, department, badgeNumber } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: (role || 'officer').toLowerCase(),
      department,
      badgeNumber,
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user (admin)
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
exports.updateUser = async (req, res, next) => {
  try {
    const { name, email, role, department, badgeNumber, isActive } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role.toLowerCase();
    if (department !== undefined) user.department = department;
    if (badgeNumber !== undefined) user.badgeNumber = badgeNumber;
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user (admin)
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get investigators and viewers
// @route   GET /api/admin/investigators-viewers
// @access  Private (Admin)
exports.getInvestigatorsAndViewers = async (req, res, next) => {
  try {
    const roles = (req.query.role || '').split(',').filter(Boolean);
    const query = roles.length
      ? { role: { $in: roles } }
      : { role: { $in: ['investigator', 'viewer'] } };

    const users = await User.find(query).select('name email role').lean();

    res.status(200).json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
};

// @desc    Get recent evidence uploads (for admin dashboard)
// @route   GET /api/admin/recent-evidence
// @access  Private (Admin)
exports.getRecentEvidence = async (req, res, next) => {
  try {
    const items = await Evidence.find({})
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const data = items.map((e) => ({
      id: e._id,
      title: e.title,
      caseNumber: e.caseNumber,
      category: e.category,
      status: e.status,
      fileSize: e.fileSize,
      createdAt: e.createdAt,
      uploadedBy: e.uploadedBy,
    }));

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
