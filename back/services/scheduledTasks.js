const cron = require('node-cron');
const notificationService = require('./notification');

class ScheduledTasksService {
  constructor() {
    this.initializeScheduledTasks();
  }

  initializeScheduledTasks() {
    // Clean up expired notifications daily at 2 AM
    cron.schedule('0 2 * * *', async () => {
      try {
        console.log('Running scheduled task: Cleanup expired notifications');
        const deletedCount = await notificationService.cleanupExpiredNotifications();
        console.log(`Cleaned up ${deletedCount} expired notifications`);
      } catch (error) {
        console.error('Error in scheduled notification cleanup:', error);
      }
    });

    // Generate weekly usage reports (every Sunday at 3 AM)
    cron.schedule('0 3 * * 0', async () => {
      try {
        console.log('Running scheduled task: Weekly usage report');
        await this.generateWeeklyReport();
      } catch (error) {
        console.error('Error generating weekly report:', error);
      }
    });

    // Check for stale purchases (every hour)
    cron.schedule('0 * * * *', async () => {
      try {
        console.log('Running scheduled task: Check stale purchases');
        await this.checkStalePurchases();
      } catch (error) {
        console.error('Error checking stale purchases:', error);
      }
    });

    console.log('Scheduled tasks initialized successfully');
  }

  async generateWeeklyReport() {
    const Purchase = require('../models/purchase');
    const User = require('../models/user');
    const VideoProgress = require('../models/videoProgress');

    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    // Get weekly statistics
    const weeklyStats = await Promise.all([
      Purchase.countDocuments({
        payment_status: 'completed',
        purchase_date: { $gte: oneWeekAgo }
      }),
      User.countDocuments({
        role: 'user',
        createdAt: { $gte: oneWeekAgo }
      }),
      VideoProgress.countDocuments({
        completed: true,
        createdAt: { $gte: oneWeekAgo }
      })
    ]);

    const [weeklyPurchases, newUsers, videosCompleted] = weeklyStats;

    console.log('Weekly Report:', {
      weeklyPurchases,
      newUsers,
      videosCompleted,
      period: oneWeekAgo.toISOString()
    });

    // You can extend this to send email reports to admins
    // or save the report to database for historical tracking
  }

  async checkStalePurchases() {
    const Purchase = require('../models/purchase');

    // Find purchases that are pending for more than 1 hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    
    const stalePurchases = await Purchase.find({
      payment_status: 'pending',
      purchase_date: { $lt: oneHourAgo }
    });

    // You might want to mark these as failed or send reminders
    if (stalePurchases.length > 0) {
      console.log(`Found ${stalePurchases.length} stale purchases`);
      
      // Mark them as failed after 24 hours
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      await Purchase.updateMany(
        {
          payment_status: 'pending',
          purchase_date: { $lt: oneDayAgo }
        },
        {
          payment_status: 'failed',
          notes: 'Automatically marked as failed due to timeout'
        }
      );
    }
  }

  // Method to manually trigger tasks (for testing)
  async runTask(taskName) {
    try {
      switch (taskName) {
        case 'cleanup-notifications':
          return await notificationService.cleanupExpiredNotifications();
        case 'weekly-report':
          return await this.generateWeeklyReport();
        case 'check-stale-purchases':
          return await this.checkStalePurchases();
        default:
          throw new Error('Unknown task name');
      }
    } catch (error) {
      console.error(`Error running task ${taskName}:`, error);
      throw error;
    }
  }
}

module.exports = new ScheduledTasksService();
