const Notification = require('../models/notification');
const User = require('../models/user');

class NotificationService {
  /**
   * Create a new notification
   * @param {Object} notificationData - Notification data
   * @returns {Promise<Object>} Created notification
   */
  async createNotification(notificationData) {
    try {
      const notification = new Notification(notificationData);
      await notification.save();
      
      return await Notification.findById(notification._id)
        .populate('book', 'title cover_image')
        .populate('video', 'title')
        .lean();
    } catch (error) {
      console.error('Error creating notification:', error);
      throw new Error('Failed to create notification');
    }
  }

  /**
   * Get user notifications
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Object>} User notifications
   */
async getUserNotifications(userId, options = {}) {
  try {
    const { 
      page = 1, 
      limit = 20, 
      unreadOnly = false,
      type 
    } = options;

    console.log('User ID:', userId);
    const user = await User.findById(userId).select('grade');
    if (!user) throw new Error('User not found');
    const grade = user.grade;
    console.log('User grade:', grade);
    
    // Build base query for user notifications
    const query = {
      $or: [
        { user: userId },
        //{ message: { $regex: grade, $options: 'i' } } // case-insensitive match for grade-specific notifications
      ],
      $and: [
        { $or: [
          { expires_at: { $exists: false } },
          { expires_at: null },
          { expires_at: { $gt: new Date() } }
        ]}
      ]
    };

    // Add read filter if only unread notifications are requested
    if (unreadOnly) {
      query.read = false;
    }
    
    if (type) {
      query.type = type;
    }

    const skip = (page - 1) * limit;

    // Fetch notifications
    const notifications = await Notification.find(query)
      .populate('book', 'title cover_image')
      .populate('video', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Count total notifications matching the query
    const total = await Notification.countDocuments(query);
    
    // Count unread notifications for this user
    const unreadCount = await Notification.countDocuments({
      $or: [
        { user: userId },
        { message: { $regex: grade, $options: 'i' } }
      ],
      read: false,
      $and: [
        { $or: [
          { expires_at: { $exists: false } },
          { expires_at: null },
          { expires_at: { $gt: new Date() } }
        ]}
      ]
    });

    return {
      notifications,
      unreadCount,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    console.error('Error getting user notifications:', error);
    throw new Error('Failed to get notifications');
  }
}

  /**
   * Mark notification as read
   * @param {string} notificationId - Notification ID
   * @param {string} userId - User ID (for security)
   * @returns {Promise<Object>} Updated notification
   */
  async markAsRead(notificationId, userId) {
    try {
      const notification = await Notification.findOne({
        _id: notificationId,
        user: userId
      });

      if (!notification) {
        throw new Error('Notification not found');
      }

      if (!notification.read) {
        notification.read = true;
        notification.read_at = new Date();
        await notification.save();
      }

      return notification;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw new Error('Failed to mark notification as read');
    }
  }

  /**
   * Mark all notifications as read for a user
   * @param {string} userId - User ID
   * @returns {Promise<number>} Number of notifications marked as read
   */
  async markAllAsRead(userId) {
    try {
      const result = await Notification.updateMany(
        { user: userId, read: false },
        { 
          read: true, 
          read_at: new Date() 
        }
      );

      return result.modifiedCount;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw new Error('Failed to mark all notifications as read');
    }
  }

  /**
   * Delete a notification
   * @param {string} notificationId - Notification ID
   * @param {string} userId - User ID (for security)
   * @returns {Promise<boolean>} Success status
   */
  async deleteNotification(notificationId, userId) {
    try {
      const result = await Notification.findOneAndDelete({
        _id: notificationId,
        user: userId
      });

      return !!result;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw new Error('Failed to delete notification');
    }
  }

  /**
   * Send notification to multiple users
   * @param {Array} userIds - Array of user IDs
   * @param {Object} notificationData - Notification data
   * @returns {Promise<Array>} Created notifications
   */
async sendBulkNotification(userIds, notificationData, batchSize = 5000) {
  try {
    let createdNotifications = [];

    for (let i = 0; i < userIds.length; i += batchSize) {
      const batch = userIds.slice(i, i + batchSize).map(userId => ({
        ...notificationData,
        user: userId
      }));
      console.log(notificationData)

      const inserted = await Notification.insertMany(batch, { ordered: false });
      createdNotifications = createdNotifications.concat(inserted);
    }

    return createdNotifications;
  } catch (error) {
    console.error('Error sending bulk notification:', error);
    throw new Error('Failed to send bulk notification');
  }
}


  /**
   * Notify users about new book release
   * @param {string} bookId - Book ID
   * @param {string} subjectId - Subject/Category ID
   * @returns {Promise<number>} Number of notifications sent
   */
  async notifyNewBook(bookId, subjectId) {
    try {
      // Find users interested in this subject
      const users = await User.find({
        'notification_preferences.new_books': true,
        'notification_preferences.push_notifications': true
      }).select('_id');

      if (users.length === 0) {
        return 0;
      }

      const Book = require('../models/book');
      const book = await Book.findById(bookId).populate('subject', 'name');

      const notificationData = {
        title: 'New Book Available!',
        message: `A new book "${book.title}" is now available in ${book.subject.name}.`,
        type: 'new_book',
        book: bookId,
        priority: 'medium',
        action_url: `/books/${bookId}`,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      };

      const userIds = users.map(user => user._id);
      await this.sendBulkNotification(userIds, notificationData);

      return users.length;
    } catch (error) {
      console.error('Error notifying new book:', error);
      throw new Error('Failed to send new book notifications');
    }
  }

  /**
   * Notify users about new video in their purchased books
   * @param {string} videoId - Video ID
   * @param {string} bookId - Book ID
   * @returns {Promise<number>} Number of notifications sent
   */
  async notifyNewVideo(videoId, bookId) {
    try {
      // Find users who have purchased this book
      const Purchase = require('../models/purchase');
      const purchases = await Purchase.find({
        book: bookId,
        payment_status: 'completed',
        access_granted: true
      }).populate('user', '_id notification_preferences');

      const eligibleUsers = purchases.filter(purchase => 
        purchase.user.notification_preferences.new_videos &&
        purchase.user.notification_preferences.push_notifications
      );

      if (eligibleUsers.length === 0) {
        return 0;
      }

      const Video = require('../models/video');
      const video = await Video.findById(videoId).populate('book', 'title');

      const notificationData = {
        title: 'New Video Added!',
        message: `A new correction video "${video.title}" has been added to "${video.book.title}".`,
        type: 'new_video',
        book: bookId,
        video: videoId,
        priority: 'medium',
        action_url: `/dashboard/books/${bookId}/videos/${videoId}`,
        expires_at: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000) // 15 days
      };

      const userIds = eligibleUsers.map(purchase => purchase.user._id);
      await this.sendBulkNotification(userIds, notificationData);

      return eligibleUsers.length;
    } catch (error) {
      console.error('Error notifying new video:', error);
      throw new Error('Failed to send new video notifications');
    }
  }

  /**
   * Send promotional notification
   * @param {Object} promotionData - Promotion details
   * @param {Array} targetUsers - Target user criteria
   * @returns {Promise<number>} Number of notifications sent
   */
  async sendPromotionalNotification(promotionData, targetUsers = {}) {
    try {
      const {
        subjects = [],
        levels = [],
        excludeRecentPurchasers = false
      } = targetUsers;

      let userQuery = {
        'notification_preferences.promotions': true,
        'notification_preferences.push_notifications': true
      };

      if (subjects.length > 0) {
        userQuery.preferred_subjects = { $in: subjects };
      }

      if (levels.length > 0) {
        userQuery.education_level = { $in: levels };
      }

      let users = await User.find(userQuery).select('_id');

      // Exclude users who made recent purchases if specified
      if (excludeRecentPurchasers) {
        const Purchase = require('../models/purchase');
        const recentPurchasers = await Purchase.find({
          purchase_date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
          payment_status: 'completed'
        }).distinct('user');

        users = users.filter(user => 
          !recentPurchasers.some(purchaser => 
            purchaser.toString() === user._id.toString()
          )
        );
      }

      if (users.length === 0) {
        return 0;
      }

      const notificationData = {
        ...promotionData,
        type: 'promotion',
        priority: 'low'
      };

      const userIds = users.map(user => user._id);
      await this.sendBulkNotification(userIds, notificationData);

      return users.length;
    } catch (error) {
      console.error('Error sending promotional notification:', error);
      throw new Error('Failed to send promotional notification');
    }
  }

  /**
   * Clean up expired notifications
   * @returns {Promise<number>} Number of deleted notifications
   */
  async cleanupExpiredNotifications() {
    try {
      const result = await Notification.deleteMany({
        expires_at: { 
          $exists: true,
          $lt: new Date() 
        }
      });

      return result.deletedCount;
    } catch (error) {
      console.error('Error cleaning up expired notifications:', error);
      throw new Error('Failed to cleanup expired notifications');
    }
  }

  /**
   * Get notification statistics for admin dashboard
   * @returns {Promise<Object>} Notification statistics
   */
  async getNotificationStats() {
    try {
      const stats = await Notification.aggregate([
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 },
            unreadCount: {
              $sum: { $cond: [{ $eq: ['$read', false] }, 1, 0] }
            }
          }
        }
      ]);

      const totalNotifications = await Notification.countDocuments();
      const totalUnread = await Notification.countDocuments({ read: false });

      return {
        total: totalNotifications,
        totalUnread,
        byType: stats
      };
    } catch (error) {
      console.error('Error getting notification stats:', error);
      throw new Error('Failed to get notification statistics');
    }
  }
}

module.exports = new NotificationService();
