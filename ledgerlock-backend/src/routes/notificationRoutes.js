const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const NotificationController = require('../controllers/notificationController');

// Create an instance of the controller class
const notificationController = new NotificationController();

// Bind all methods so `this` works properly inside class methods
router.get(
    '/users/:userId/notifications',
    protect,
    notificationController.getUserNotifications.bind(notificationController)
);

router.patch(
    '/notifications/:notificationId/read',
    protect,
    notificationController.markAsRead.bind(notificationController)
);

router.patch(
    '/users/:userId/notifications/read-all',
    protect,
    notificationController.markAllAsRead.bind(notificationController)
);

router.put(
    '/users/:userId/notification-preferences',
    protect,
    notificationController.updatePreferences.bind(notificationController)
);

module.exports = router;
