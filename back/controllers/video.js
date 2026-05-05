
const videoService = require('../services/video');

class VideoController {
  /**
   * Get video details with streaming URL
   */

    /**
   * Get all videos (Admin only)
   */
    /**
   * Get free videos (is_free = true)
   */
  async getFreeVideos(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const query = { is_free: true };
      const total = await videoService.countVideos(query);
      const videos = await videoService.getVideos(query, skip, limit);
      res.status(200).json({
        success: true,
        data: videos,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error in getFreeVideos:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get all PDFs linked to free videos along with file names from Google Drive
   */
  async getFreePdfs(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const { results, total } = await videoService.getFreePdfs({ skip, limit });

      res.status(200).json({
        success: true,
        data: results,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error in getFreePdfs:', error);
      res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  async getAllVideos(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const [videos, total] = await Promise.all([
        videoService.getAllVideos({ skip, limit }),
        videoService.countAllVideos()
      ]);

      res.status(200).json({
        success: true,
        data: videos,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error in getAllVideos:', error);
      res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }


  async getVideoById(req, res) {
    try {
      const { videoId } = req.params;
      // allow unauthenticated access for public route
      const userId = req.user && req.user._id ? req.user._id : null;

      let video = await videoService.getVideoById(videoId, userId);

          // If the service returned a relative playableLink, make it absolute using request origin
          try {
            const origin = `${req.protocol}://${req.get('host')}`;
            if (video && video.playableLink && video.playableLink.startsWith('/')) {
              video = { ...video, playableLink: `${origin}${video.playableLink}` };
            }
          } catch (err) {
            // ignore origin construction errors and return video as-is
          }

          res.status(200).json({
            success: true,
            data: video
          });
        } catch (error) {
          console.error('Error in getVideoById:', error);
          res.status(error.message === 'Video not found' ? 404 : 
                    error.message.includes('Access denied') ? 403 : 500).json({
            success: false,
            message: error.message || 'Internal server error'
          });
    }
  }

  /**
   * Update video progress
   */
  async updateProgress(req, res) {
    try {
      const { videoId } = req.params;
      const userId = req.user.id;
      const progressData = req.body;

      // Validate progress data
      if (typeof progressData.watchedDuration !== 'number' || progressData.watchedDuration < 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid watched duration'
        });
      }

      const progress = await videoService.updateVideoProgress(userId, videoId, progressData);

      res.status(200).json({
        success: true,
        message: 'Progress updated successfully',
        data: {
          watchedDuration: progress.watched_duration,
          percentageWatched: progress.percentage_watched,
          completed: progress.completed
        }
      });
    } catch (error) {
      console.error('Error in updateProgress:', error);
      res.status(error.message.includes('Access denied') ? 403 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Check video access
   */
  async checkAccess(req, res) {
    try {
      const { videoId } = req.params;
      const userId = req.user.id;

      const hasAccess = await videoService.checkVideoAccess(userId, videoId);

      res.status(200).json({
        success: true,
        data: { hasAccess }
      });
    } catch (error) {
      console.error('Error in checkAccess:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get user's overall video progress
   */
  async getUserProgress(req, res) {
    try {
      const userId = req.user.id;
      const { bookId } = req.query;

      if (bookId) {
        // Get progress for specific book
        const progress = await videoService.getBookProgress(userId, bookId);
        return res.status(200).json({
          success: true,
          data: progress
        });
      }

      // Get overall progress across all books
      const VideoProgress = require('../models/videoProgress');
      const Purchase = require('../models/purchase');

      const overallStats = await VideoProgress.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: '$book',
            totalVideos: { $sum: 1 },
            completedVideos: {
              $sum: { $cond: [{ $eq: ['$completed', true] }, 1, 0] }
            },
            averageProgress: { $avg: '$percentage_watched' },
            totalWatchTime: { $sum: '$watched_duration' }
          }
        },
        {
          $lookup: {
            from: 'books',
            localField: '_id',
            foreignField: '_id',
            as: 'bookInfo'
          }
        },
        { $unwind: '$bookInfo' },
        {
          $project: {
            book: {
              id: '$bookInfo._id',
              title: '$bookInfo.title',
              cover_image: '$bookInfo.cover_image'
            },
            totalVideos: 1,
            completedVideos: 1,
            averageProgress: { $round: ['$averageProgress', 2] },
            totalWatchTime: { $round: [{ $divide: ['$totalWatchTime', 60] }, 2] } // Convert to minutes
          }
        }
      ]);

      res.status(200).json({
        success: true,
        data: overallStats
      });
    } catch (error) {
      console.error('Error in getUserProgress:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Create a new video (Admin only)
   */
  async createVideo(req, res) {
    try {
      const videoData = req.body;
      console.log(videoData);
      // Validate required fields
      const requiredFields = ['title', 'is_free', 'description', 'book', 'module', 'order', 'google_drive_file_id', 'duration'];
      for (const field of requiredFields) {
        const val = videoData[field];
        // allow explicit false for boolean fields like is_free
        if (val === undefined || val === null) {
          console.log(`${field} is missing`);
          return res.status(400).json({
            success: false,
            message: `${field} is required`
          });
        }
        // additionally reject empty strings for string fields
        if (typeof val === 'string' && val.trim() === '') {
          console.log(`${field} is empty string`);
          return res.status(400).json({
            success: false,
            message: `${field} is required`
          });
        }
      }

      const video = await videoService.createVideo(videoData);

      res.status(201).json({
        success: true,
        message: 'Video created successfully',
        data: video
      });
    } catch (error) {
      console.error('Error in createVideo:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Update a video (Admin only)
   */
  async updateVideo(req, res) {
    try {
      const { videoId } = req.params;
      const updateData = req.body;

      const video = await videoService.updateVideo(videoId, updateData);

      res.status(200).json({
        success: true,
        message: 'Video updated successfully',
        data: video
      });
    } catch (error) {
      console.error('Error in updateVideo:', error);
      res.status(error.message === 'Video not found' ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Delete a video (Admin only)
   */
  async deleteVideo(req, res) {
    try {
      const { videoId } = req.params;

      await videoService.deleteVideo(videoId);

      res.status(200).json({
        success: true,
        message: 'Video deleted successfully'
      });
    } catch (error) {
      console.error('Error in deleteVideo:', error);
      res.status(error.message === 'Video not found' ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get video analytics (Admin only)
   */
  async getVideoAnalytics(req, res) {
    try {
      const { videoId } = req.params;
      
      const VideoProgress = require('../models/videoProgress');

      const analytics = await VideoProgress.aggregate([
        { $match: { video: videoId } },
        {
          $group: {
            _id: null,
            totalViews: { $sum: 1 },
            uniqueViewers: { $addToSet: '$user' },
            averageProgress: { $avg: '$percentage_watched' },
            completionRate: {
              $avg: { $cond: [{ $eq: ['$completed', true] }, 1, 0] }
            },
            totalWatchTime: { $sum: '$watched_duration' },
            averageWatchTime: { $avg: '$watched_duration' }
          }
        },
        {
          $project: {
            totalViews: 1,
            uniqueViewers: { $size: '$uniqueViewers' },
            averageProgress: { $round: ['$averageProgress', 2] },
            completionRate: { $round: [{ $multiply: ['$completionRate', 100] }, 2] },
            totalWatchTime: { $round: [{ $divide: ['$totalWatchTime', 60] }, 2] },
            averageWatchTime: { $round: [{ $divide: ['$averageWatchTime', 60] }, 2] }
          }
        }
      ]);

      // Get progress distribution
      const progressDistribution = await VideoProgress.aggregate([
        { $match: { video: videoId } },
        {
          $bucket: {
            groupBy: '$percentage_watched',
            boundaries: [0, 25, 50, 75, 90, 100],
            default: 'other',
            output: {
              count: { $sum: 1 }
            }
          }
        }
      ]);

      res.status(200).json({
        success: true,
        data: {
          overview: analytics[0] || {
            totalViews: 0,
            uniqueViewers: 0,
            averageProgress: 0,
            completionRate: 0,
            totalWatchTime: 0,
            averageWatchTime: 0
          },
          progressDistribution
        }
      });
    } catch (error) {
      console.error('Error in getVideoAnalytics:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get video watch history for a user
   */
  async getWatchHistory(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 10 } = req.query;

      const skip = (page - 1) * limit;

      const VideoProgress = require('../models/videoProgress');

      const history = await VideoProgress.find({ user: userId })
        .populate({
          path: 'video',
          select: 'title chapter order',
          populate: {
            path: 'book',
            select: 'title cover_image'
          }
        })
        .sort({ last_watched: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

      const total = await VideoProgress.countDocuments({ user: userId });

      res.status(200).json({
        success: true,
        data: history,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error in getWatchHistory:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Resume video from last position
   */
  async resumeVideo(req, res) {
    try {
      const { videoId } = req.params;
      const userId = req.user.id;

      const VideoProgress = require('../models/videoProgress');

      const progress = await VideoProgress.findOne({
        user: userId,
        video: videoId
      }).populate('video', 'title duration');

      if (!progress) {
        return res.status(404).json({
          success: false,
          message: 'No progress found for this video'
        });
      }

      res.status(200).json({
        success: true,
        data: {
          videoId: progress.video._id,
          title: progress.video.title,
          resumePosition: progress.watched_duration,
          percentage: progress.percentage_watched,
          lastWatched: progress.last_watched
        }
      });
    } catch (error) {
      console.error('Error in resumeVideo:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }
}

module.exports = new VideoController();
