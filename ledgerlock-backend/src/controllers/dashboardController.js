const Evidence = require('../models/Evidence');
const User = require('../models/User');
const AccessRequest = require('../models/AccessRequest');
const AuditTrail = require('../models/AuditTrail');
const Notification = require('../models/Notification');

class DashboardController {

    /**
     * Get Admin Dashboard Statistics
     * Real-time overview of system metrics
     */
    async getAdminDashboard(req, res) {
        try {
            const now = new Date();
            const last24Hours = new Date(now - 24 * 60 * 60 * 1000);
            const last7Days = new Date(now - 7 * 24 * 60 * 60 * 1000);
            const last30Days = new Date(now - 30 * 24 * 60 * 60 * 1000);

            // User Statistics
            const totalUsers = await User.countDocuments();
            const activeUsers = await User.countDocuments({ isActive: true });
            const newUsersToday = await User.countDocuments({ 
                createdAt: { $gte: last24Hours } 
            });
            const usersByRole = await User.aggregate([
                { $group: { _id: '$role', count: { $sum: 1 } } }
            ]);

            // Evidence Statistics
            const totalEvidence = await Evidence.countDocuments();
            const evidenceByCategory = await Evidence.aggregate([
                { $group: { _id: '$category', count: { $sum: 1 } } }
            ]);
            const evidenceByStatus = await Evidence.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ]);
            const evidenceUploadedToday = await Evidence.countDocuments({
                createdAt: { $gte: last24Hours }
            });
            const evidenceUploadedThisWeek = await Evidence.countDocuments({
                createdAt: { $gte: last7Days }
            });

            // Access Request Statistics
            const totalAccessRequests = await AccessRequest.countDocuments();
            const pendingRequests = await AccessRequest.countDocuments({ 
                status: 'pending' 
            });
            const approvedRequests = await AccessRequest.countDocuments({ 
                status: 'approved' 
            });
            const rejectedRequests = await AccessRequest.countDocuments({ 
                status: 'rejected' 
            });
            const requestsToday = await AccessRequest.countDocuments({
                createdAt: { $gte: last24Hours }
            });

            // Recent Activity (last 10 actions)
            const recentActivity = await AuditTrail.find()
                .populate('performedBy', 'name email role')
                .populate('evidenceId', 'title caseNumber')
                .sort({ createdAt: -1 })
                .limit(10);

            // Activity Trends (last 7 days)
            const activityTrends = await AuditTrail.aggregate([
                {
                    $match: { createdAt: { $gte: last7Days } }
                },
                {
                    $group: {
                        _id: {
                            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                            action: '$action'
                        },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { '_id.date': 1 } }
            ]);

            // Top Active Users (by audit trail actions)
            const topActiveUsers = await AuditTrail.aggregate([
                {
                    $match: { createdAt: { $gte: last30Days } }
                },
                {
                    $group: {
                        _id: '$performedBy',
                        actionCount: { $sum: 1 }
                    }
                },
                { $sort: { actionCount: -1 } },
                { $limit: 5 },
                {
                    $lookup: {
                        from: 'users',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'user'
                    }
                },
                { $unwind: '$user' },
                {
                    $project: {
                        name: '$user.name',
                        email: '$user.email',
                        role: '$user.role',
                        actionCount: 1
                    }
                }
            ]);

            // Storage Statistics
            const storageStats = await Evidence.aggregate([
                {
                    $group: {
                        _id: null,
                        totalSize: { $sum: '$fileSize' },
                        avgSize: { $avg: '$fileSize' }
                    }
                }
            ]);

            res.json({
                success: true,
                data: {
                    users: {
                        total: totalUsers,
                        active: activeUsers,
                        newToday: newUsersToday,
                        byRole: usersByRole
                    },
                    evidence: {
                        total: totalEvidence,
                        uploadedToday: evidenceUploadedToday,
                        uploadedThisWeek: evidenceUploadedThisWeek,
                        byCategory: evidenceByCategory,
                        byStatus: evidenceByStatus
                    },
                    accessRequests: {
                        total: totalAccessRequests,
                        pending: pendingRequests,
                        approved: approvedRequests,
                        rejected: rejectedRequests,
                        requestsToday: requestsToday
                    },
                    storage: storageStats[0] || { totalSize: 0, avgSize: 0 },
                    recentActivity,
                    activityTrends,
                    topActiveUsers
                }
            });

        } catch (error) {
            console.error('Error fetching admin dashboard:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching dashboard data'
            });
        }
    }

    /**
     * Get Lawyer/Investigator Dashboard Statistics
     * Personalized dashboard for investigators
     */
    async getLawyerDashboard(req, res) {
        try {
            const userId = req.user._id;
            const now = new Date();
            const last7Days = new Date(now - 7 * 24 * 60 * 60 * 1000);
            const last30Days = new Date(now - 30 * 24 * 60 * 60 * 1000);

            // My Evidence Statistics
            const myEvidenceCount = await Evidence.countDocuments({ 
                uploadedBy: userId 
            });
            const myActiveEvidence = await Evidence.countDocuments({ 
                uploadedBy: userId,
                status: 'active'
            });
            const evidenceIOwn = await Evidence.countDocuments({ 
                currentOwner: userId 
            });

            // My Access Requests
            const myPendingRequests = await AccessRequest.countDocuments({
                requestedBy: userId,
                status: 'pending'
            });
            const myApprovedRequests = await AccessRequest.countDocuments({
                requestedBy: userId,
                status: 'approved'
            });
            const myRejectedRequests = await AccessRequest.countDocuments({
                requestedBy: userId,
                status: 'rejected'
            });

            // Recent Access Requests
            const recentRequests = await AccessRequest.find({ 
                requestedBy: userId 
            })
                .populate('evidenceId', 'title caseNumber category')
                .populate('reviewedBy', 'name email')
                .sort({ createdAt: -1 })
                .limit(5);

            // My Recent Activity
            const myRecentActivity = await AuditTrail.find({ 
                performedBy: userId 
            })
                .populate('evidenceId', 'title caseNumber')
                .sort({ createdAt: -1 })
                .limit(10);

            // Evidence I Can Access (approved requests)
            const accessibleEvidence = await AccessRequest.find({
                requestedBy: userId,
                status: 'approved',
                $or: [
                    { expiresAt: { $exists: false } },
                    { expiresAt: { $gt: now } }
                ]
            })
                .populate('evidenceId', 'title caseNumber category uploadedBy')
                .populate('evidenceId.uploadedBy', 'name email')
                .limit(10);

            // My Cases (unique case numbers from my evidence)
            const myCases = await Evidence.aggregate([
                { $match: { uploadedBy: userId } },
                { 
                    $group: { 
                        _id: '$caseNumber',
                        evidenceCount: { $sum: 1 },
                        lastUpdated: { $max: '$updatedAt' }
                    } 
                },
                { $sort: { lastUpdated: -1 } },
                { $limit: 10 }
            ]);

            // Activity Trends (last 7 days)
            const myActivityTrends = await AuditTrail.aggregate([
                {
                    $match: { 
                        performedBy: userId,
                        createdAt: { $gte: last7Days } 
                    }
                },
                {
                    $group: {
                        _id: {
                            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                            action: '$action'
                        },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { '_id.date': 1 } }
            ]);

            // Unread Notifications
            const unreadNotifications = await Notification.countDocuments({
                user: userId,
                read: false
            });

            // Recent Notifications
            const recentNotifications = await Notification.find({ 
                user: userId 
            })
                .sort({ createdAt: -1 })
                .limit(5);

            res.json({
                success: true,
                data: {
                    evidence: {
                        uploaded: myEvidenceCount,
                        active: myActiveEvidence,
                        owned: evidenceIOwn
                    },
                    accessRequests: {
                        pending: myPendingRequests,
                        approved: myApprovedRequests,
                        rejected: myRejectedRequests,
                        recent: recentRequests
                    },
                    accessibleEvidence: accessibleEvidence.map(req => req.evidenceId),
                    myCases,
                    recentActivity: myRecentActivity,
                    activityTrends: myActivityTrends,
                    notifications: {
                        unread: unreadNotifications,
                        recent: recentNotifications
                    }
                }
            });

        } catch (error) {
            console.error('Error fetching lawyer dashboard:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching dashboard data'
            });
        }
    }

    /**
     * Get Real-time System Health Metrics
     */
    async getSystemHealth(req, res) {
        try {
            const now = new Date();
            const last5Minutes = new Date(now - 5 * 60 * 1000);

            // Recent activity count (last 5 minutes)
            const recentActivityCount = await AuditTrail.countDocuments({
                createdAt: { $gte: last5Minutes }
            });

            // Pending requests count
            const pendingCount = await AccessRequest.countDocuments({
                status: 'pending'
            });

            // Active users (users with activity in last 5 minutes)
            const activeUsersCount = await AuditTrail.distinct('performedBy', {
                createdAt: { $gte: last5Minutes }
            }).then(users => users.length);

            res.json({
                success: true,
                data: {
                    timestamp: now,
                    recentActivity: recentActivityCount,
                    pendingRequests: pendingCount,
                    activeUsers: activeUsersCount,
                    status: 'healthy'
                }
            });

        } catch (error) {
            console.error('Error fetching system health:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching system health'
            });
        }
    }

    /**
     * Get Activity Feed (real-time updates)
     */
    async getActivityFeed(req, res) {
        try {
            const { limit = 20, page = 1, userId } = req.query;
            const skip = (page - 1) * limit;

            const filter = userId ? { performedBy: userId } : {};

            const activities = await AuditTrail.find(filter)
                .populate('performedBy', 'name email role')
                .populate('evidenceId', 'title caseNumber')
                .populate('toUser', 'name email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit));

            const total = await AuditTrail.countDocuments(filter);

            res.json({
                success: true,
                data: activities,
                pagination: {
                    total,
                    page: parseInt(page),
                    totalPages: Math.ceil(total / limit)
                }
            });

        } catch (error) {
            console.error('Error fetching activity feed:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching activity feed'
            });
        }
    }
}

module.exports = new DashboardController();
