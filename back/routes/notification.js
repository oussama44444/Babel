const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification');
const auth = require('../middlewares/auth');
const adminAuth = require('../middlewares/adminAuth');

// Protected routes (authentication required)
router.get('/', auth, notificationController.getUserNotifications);
router.get('/unread', auth, notificationController.getUnreadNotifications);
router.get('/unread-count', auth, notificationController.getUnreadCount);
router.get('/preferences', auth, notificationController.getNotificationPreferences);
router.put('/preferences', auth, notificationController.updateNotificationPreferences);
router.patch('/:notificationId/read', auth, notificationController.markAsRead);
router.patch('/mark-all-read', auth, notificationController.markAllAsRead);
router.delete('/:notificationId', auth, notificationController.deleteNotification);

// Admin routes (admin authentication required)
router.post('/create', adminAuth, notificationController.createNotification);
router.post('/bulk', adminAuth, notificationController.sendBulkNotification);
router.post('/promotional', adminAuth, notificationController.sendPromotionalNotification);
router.get('/stats', adminAuth, notificationController.getNotificationStats);
router.delete('/cleanup', adminAuth, notificationController.cleanupExpiredNotifications);

module.exports = router;
