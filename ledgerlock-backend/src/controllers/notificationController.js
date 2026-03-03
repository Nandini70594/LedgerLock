const Notification = require('../models/Notification');
const User = require('../models/User');
const notificationService = require('../services/notificationService');

class NotificationController {

    /**
     * Get all notifications for a user
     */
    async getUserNotifications(req, res) {
        try {
            const { userId } = req.params;
            const { limit = 20, page = 1 } = req.query;
            const skip = (page - 1) * limit;

            const notifications = await Notification.find({ user: userId })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit));

            const total = await Notification.countDocuments({ user: userId });
            const unreadCount = await Notification.countDocuments({
                user: userId,
                read: false
            });

            res.json({
                success: true,
                data: notifications,
                pagination: {
                    total,
                    page: parseInt(page),
                    totalPages: Math.ceil(total / limit),
                    unreadCount
                }
            });

        } catch (error) {
            console.error('Error fetching notifications:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching notifications'
            });
        }
    }

    /**
     * Mark a single notification as read
     */
    async markAsRead(req, res) {
        try {
            const { notificationId } = req.params;

            const notification = await Notification.findByIdAndUpdate(
                notificationId,
                { read: true },
                { new: true }
            );

            if (!notification) {
                return res.status(404).json({
                    success: false,
                    message: 'Notification not found'
                });
            }

            res.json({
                success: true,
                data: notification
            });

        } catch (error) {
            console.error('Error marking notification as read:', error);
            res.status(500).json({
                success: false,
                message: 'Error marking notification as read'
            });
        }
    }

    /**
     * Mark ALL notifications of a user as read
     */
    async markAllAsRead(req, res) {
        try {
            const { userId } = req.params;

            await Notification.updateMany(
                { user: userId, read: false },
                { $set: { read: true } }
            );

            res.json({
                success: true,
                message: 'All notifications marked as read'
            });

        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            res.status(500).json({
                success: false,
                message: 'Error marking all notifications as read'
            });
        }
    }

    /**
     * Update a user's notification preferences
     */
    async updatePreferences(req, res) {
        try {
            const { userId } = req.params;
            const { preferences } = req.body;

            const user = await User.findByIdAndUpdate(
                userId,
                { notificationPreferences: preferences },
                { new: true, runValidators: true }
            );

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            res.json({
                success: true,
                data: user.notificationPreferences
            });

        } catch (error) {
            console.error('Error updating notification preferences:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating notification preferences'
            });
        }
    }

    /**
     * Create a new notification (used internally by other modules)
     */
    async createNotification(io, {
        userId,
        title,
        message,
        type = 'in-app',
        actionUrl = '',
        metadata = {}
    }) {
        try {
            const user = await User.findById(userId);
            if (!user) return { success: false, message: 'User not found' };

            const notification = new Notification({
                user: userId,
                title,
                message,
                type,
                actionUrl,
                metadata,
                read: false
            });

            await notification.save();

            // Send real-time notification (socket.io)
            if (user.notificationPreferences?.inApp) {
                notificationService.sendInAppNotification(io, userId, {
                    _id: notification._id,
                    title,
                    message,
                    type,
                    actionUrl,
                    metadata,
                    read: false,
                    createdAt: notification.createdAt
                });
            }

            // Send email if enabled
            if (type !== 'in-app' && user.notificationPreferences?.email) {
                const emailHtml = `
                    <div>
                        <h2>${title}</h2>
                        <p>${message}</p>
                        ${actionUrl ? `<p><a href="${actionUrl}">View Details</a></p>` : ''}
                        <p>Best regards,<br>LedgerLock Team</p>
                    </div>
                `;

                await notificationService.sendEmail(
                    user.email,
                    title,
                    emailHtml
                );
            }

            return { success: true, notification };

        } catch (error) {
            console.error('Error creating notification:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = NotificationController;
