const Evidence = require('../../models/Evidence');
const Case = require('../../models/Case');
const AccessRequest = require('../../models/AccessRequest');
const AuditTrail = require('../../models/AuditTrail');

exports.getLawyerDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      uploadedCount,
      activeCount,
      ownedCount,
      pendingReq,
      approvedReq,
      rejectedReq,
      accessibleEvidence,
      myCases,
      recentActivity,
    ] = await Promise.all([
      Evidence.countDocuments({ uploadedBy: userId }),
      Evidence.countDocuments({ uploadedBy: userId, status: 'active' }),
      Evidence.countDocuments({ currentOwner: userId }),
      AccessRequest.countDocuments({ requestedBy: userId, status: 'pending' }),
      AccessRequest.countDocuments({ requestedBy: userId, status: 'approved' }),
      AccessRequest.countDocuments({ requestedBy: userId, status: 'rejected' }),
      Evidence.find({ uploadedBy: userId }).limit(10),
      Case.find({ $or: [{ lead: userId }, { team: userId }] })
        .sort({ updatedAt: -1 })
        .limit(10)
        .lean()
        .then((cases) =>
          cases.map((c) => ({
            _id: c._id,
            evidenceCount: c.evidenceCount || 0,
            lastUpdated: c.updatedAt,
          }))
        ),
      AuditTrail.find({ performedBy: userId })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate({
          path: 'evidenceId',
          select: 'caseNumber title fileName originalName category fileSize',
        }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        evidence: {
          uploaded: uploadedCount,
          active: activeCount,
          owned: ownedCount,
        },
        accessRequests: {
          pending: pendingReq,
          approved: approvedReq,
          rejected: rejectedReq,
          recent: [],
        },
        accessibleEvidence,
        myCases,
        recentActivity,
        activityTrends: [],
        notifications: { unread: 0, recent: [] },
      },
    });
  } catch (err) {
    next(err);
  }
};
