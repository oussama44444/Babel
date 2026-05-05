const notificationService = require('../services/notification');

class NotificationController {
  /**
   * Get user notifications
   */
  async getUserNotifications(req, res) {
    try {
      const userId = req.user._id;
      const options = {
        page: req.query.page,
        limit: req.query.limit,
        unreadOnly: req.query.unreadOnly === 'true' || req.query.read === 'false', // Only show unread if specified
        type: req.query.type
      };

      const result = await notificationService.getUserNotifications(userId, options);

      res.status(200).json({
        success: true,
        data: result.notifications,
        unreadCount: result.unreadCount,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in getUserNotifications:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get only unread notifications
   */
  async getUnreadNotifications(req, res) {
    try {
      const userId = req.user._id;
      const options = {
        page: req.query.page,
        limit: req.query.limit,
        unreadOnly: true, // Force to only show unread notifications
        type: req.query.type
      };

      const result = await notificationService.getUserNotifications(userId, options);

      res.status(200).json({
        success: true,
        data: result.notifications,
        unreadCount: result.unreadCount,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in getUnreadNotifications:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(req, res) {
    try {
      const { notificationId } = req.params;
      const userId = req.user._id;
      console.log('Marking notification as read:', notificationId);

      const notification = await notificationService.markAsRead(notificationId, userId);

      res.status(200).json({
        success: true,
        message: 'Notification marked as read',
        data: notification
      });
    } catch (error) {
      console.error('Error in markAsRead:', error);
      res.status(error.message === 'Notification not found' ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(req, res) {
    try {
      const userId = req.user._id;

      const count = await notificationService.markAllAsRead(userId);

      res.status(200).json({
        success: true,
        message: `${count} notifications marked as read`
      });
    } catch (error) {
      console.error('Error in markAllAsRead:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(req, res) {
    try {
      const { notificationId } = req.params;
      const userId = req.user._id;

      const success = await notificationService.deleteNotification(notificationId, userId);

      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Notification not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Notification deleted successfully'
      });
    } catch (error) {
      console.error('Error in deleteNotification:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(req, res) {
    try {
      const userId = req.user._id;

      const Notification = require('../models/notification');
      const count = await Notification.countDocuments({
        user: userId,
        read: false,
        $or: [
          { expires_at: { $exists: false } },
          { expires_at: null },
          { expires_at: { $gt: new Date() } }
        ]
      });

      res.status(200).json({
        success: true,
        data: { unreadCount: count }
      });
    } catch (error) {
      console.error('Error in getUnreadCount:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Send bulk notification (Admin only)
   */
  async sendBulkNotification(req, res) {
    try {
      const { userIds, notificationData } = req.body;

      if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'User IDs array is required'
        });
      }

      if (!notificationData || !notificationData.title || !notificationData.message) {
        return res.status(400).json({
          success: false,
          message: 'Notification title and message are required'
        });
      }

      const notifications = await notificationService.sendBulkNotification(userIds, notificationData);

      res.status(201).json({
        success: true,
        message: `${notifications.length} notifications sent successfully`,
        data: { sentCount: notifications.length }
      });
    } catch (error) {
      console.error('Error in sendBulkNotification:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Send promotional notification (Admin only)
   */
  async sendPromotionalNotification(req, res) {
    try {
      const { promotionData, targetUsers } = req.body;

      if (!promotionData || !promotionData.title || !promotionData.message) {
        return res.status(400).json({
          success: false,
          message: 'Promotion title and message are required'
        });
      }

      const sentCount = await notificationService.sendPromotionalNotification(
        promotionData,
        targetUsers || {}
      );

      res.status(201).json({
        success: true,
        message: `Promotional notification sent to ${sentCount} users`,
        data: { sentCount }
      });
    } catch (error) {
      console.error('Error in sendPromotionalNotification:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get notification statistics (Admin only)
   */
  async getNotificationStats(req, res) {
    try {
      const stats = await notificationService.getNotificationStats();

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error in getNotificationStats:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Create custom notification (Admin only)
   */
  async createNotification(req, res) {
    try {
      const notificationData = req.body;

      if (!notificationData.user || !notificationData.title || !notificationData.message) {
        return res.status(400).json({
          success: false,
          message: 'User ID, title, and message are required'
        });
      }

      const notification = await notificationService.createNotification(notificationData);

      res.status(201).json({
        success: true,
        message: 'Notification created successfully',
        data: notification
      });
    } catch (error) {
      console.error('Error in createNotification:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Update notification preferences
   */
  async updateNotificationPreferences(req, res) {
    try {
      const userId = req.user._id;
      const preferences = req.body;

      const User = require('../models/user');
      
      const validPreferences = {
        email_notifications: preferences.email_notifications,
        push_notifications: preferences.push_notifications,
        new_books: preferences.new_books,
        new_videos: preferences.new_videos,
        promotions: preferences.promotions
      };

      // Remove undefined values
      Object.keys(validPreferences).forEach(key => {
        if (validPreferences[key] === undefined) {
          delete validPreferences[key];
        }
      });

      const user = await User.findByIdAndUpdate(
        userId,
        { 
          $set: {
            ...Object.keys(validPreferences).reduce((acc, key) => {
              acc[`notification_preferences.${key}`] = validPreferences[key];
              return acc;
            }, {})
          }
        },
        { new: true }
      ).select('notification_preferences');

      res.status(200).json({
        success: true,
        message: 'Notification preferences updated successfully',
        data: user.notification_preferences
      });
    } catch (error) {
      console.error('Error in updateNotificationPreferences:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get notification preferences
   */
  async getNotificationPreferences(req, res) {
    try {
      const userId = req.user._id;

      const User = require('../models/user');
      const user = await User.findById(userId).select('notification_preferences');

      res.status(200).json({
        success: true,
        data: user.notification_preferences || {
          email_notifications: true,
          push_notifications: true,
          new_books: true,
          new_videos: true,
          promotions: true
        }
      });
    } catch (error) {
      console.error('Error in getNotificationPreferences:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Clean up expired notifications (Admin only)
   */
  async cleanupExpiredNotifications(req, res) {
    try {
      const deletedCount = await notificationService.cleanupExpiredNotifications();

      res.status(200).json({
        success: true,
        message: `${deletedCount} expired notifications cleaned up`,
        data: { deletedCount }
      });
    } catch (error) {
      console.error('Error in cleanupExpiredNotifications:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }
}

module.exports = new NotificationController();
