
const Video = require('../models/video');
const VideoProgress = require('../models/videoProgress');
const Purchase = require('../models/purchase');
const Book = require('../models/book');
const Module = require('../models/module');
const googleDriveService = require('./googleDriveService'); // Now only returns public links

// Valid payment statuses that grant access
const VALID_PURCHASE_STATUSES = ['Payée', 'accès admin'];

class VideoService {
    /**
     * Count videos matching a query
     */
    async countVideos(query) {
      return await Video.countDocuments(query).exec();
    }

    /**
     * Get videos matching a query with pagination
     */
    async getVideos(query, skip = 0, limit = 10) {
      return await Video.find(query)
        .populate('book', 'title')
        .populate('module', 'title order')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec();
    }
  /**
   * Get all videos (Admin only)
   */

  /**
   * Get video details with access control
   * @param {string} videoId - Video ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Video details
   */
  async getVideoById(videoId, userId) {
  try {
    const video = await Video.findById(videoId)
      .populate('book', 'title')
      .populate('module', 'title order')
      .lean();

    if (!video) throw new Error('Video not found');

    const hasAccess = await this.checkVideoAccess(userId, videoId);

    if (!hasAccess && !video.is_preview && !video.is_free) {
      throw new Error('Access denied. Please purchase the book to access this video.');
    }

    // Get user's progress for this video
    const progress = await VideoProgress.findOne({ user: userId, video: videoId });

    let streamingUrl = null;
    if (hasAccess || video.is_preview || video.is_free) {
      streamingUrl = `https://drive.google.com/file/d/${video.google_drive_file_id}/preview`;
    }

    // --- Add PDF metadata here ---
    let pdfs = [];
    if (Array.isArray(video.pdf_files) && video.pdf_files.length > 0) {
      const ids = video.pdf_files; // array of Google Drive file IDs
      const settled = await Promise.allSettled(
        ids.map(id => googleDriveService.getFileMetadata(id)) // your function to fetch metadata
      );

      pdfs = settled.map((s, idx) => {
        const fileId = ids[idx];
        if (s.status === 'fulfilled' && s.value) {
          const meta = s.value;
          return {
            id: fileId,
            name: meta.name || fileId,
            webViewLink: meta.webViewLink || `https://drive.google.com/file/d/${fileId}/view`,
            mimeType: meta.mimeType || null,
            thumbnailLink: meta.thumbnailLink || null
          };
        }
        // fallback
        return {
          id: fileId,
          name: fileId,
          webViewLink: `https://drive.google.com/file/d/${fileId}/view`
        };
      }).filter(p => p);
    }

    return {
      ...video,
      streamingUrl,
      playableLink: `/api/video/stream/${video.google_drive_file_id}`,
      userProgress: progress
        ? {
            watchedDuration: progress.watched_duration,
            percentageWatched: progress.percentage_watched,
            completed: progress.completed,
            lastWatched: progress.last_watched
          }
        : null,
      hasAccess: hasAccess || video.is_preview || video.is_free,
      pdfs // <-- attach PDFs here
    };

  } catch (error) {
    console.error('Error getting video:', error);
    throw new Error(error.message || 'Failed to fetch video');
  }
}


  /**
   * Check if user has access to a video
   * @param {string} userId - User ID
   * @param {string} videoId - Video ID
   * @returns {Promise<boolean>} Access status
   */
  async checkVideoAccess(userId, videoId) {
    try {
      const video = await Video.findById(videoId);
      if (!video) return false;

      // Check if user has purchased the book
      const purchase = await Purchase.findOne({
        user: userId,
        books: { $in: [video.book] },
        payment_status: { $in: VALID_PURCHASE_STATUSES },
        access_granted: true
      });

      if (!purchase) return false;

      // Check if access is still valid (if there's an expiration date)
      if (purchase.access_expires && new Date() > purchase.access_expires) {
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error checking video access:', error);
      return false;
    }
  }

  /**
   * Update video progress for a user
   * @param {string} userId - User ID
   * @param {string} videoId - Video ID
   * @param {Object} progressData - Progress data
   * @returns {Promise<Object>} Updated progress
   */
  async updateVideoProgress(userId, videoId, progressData) {
    try {
      const { watchedDuration, totalDuration } = progressData;

      // Verify user has access to this video
      const hasAccess = await this.checkVideoAccess(userId, videoId);
      if (!hasAccess) {
        const video = await Video.findById(videoId);
        if (!video || !video.is_preview) {
          throw new Error('Access denied');
        }
      }

      const video = await Video.findById(videoId);
      if (!video) {
        throw new Error('Video not found');
      }

      // Find or create progress record
      let progress = await VideoProgress.findOne({
        user: userId,
        video: videoId
      });

      if (progress) {
        // Update existing progress
        progress.watched_duration = Math.max(progress.watched_duration, watchedDuration);
        progress.total_duration = totalDuration || progress.total_duration;
        progress.last_watched = new Date();
        progress.watch_count += 1;
      } else {
        // Create new progress record
        progress = new VideoProgress({
          user: userId,
          video: videoId,
          book: video.book,
          watched_duration: watchedDuration,
          total_duration: totalDuration || video.duration,
          last_watched: new Date()
        });
      }

      await progress.save();

      // Update user's total videos watched count
      if (progress.completed) {
        await this.updateUserVideoStats(userId);
      }

      // Update purchase completion percentage
      await this.updatePurchaseProgress(userId, video.book);

      return progress;
    } catch (error) {
      console.error('Error updating video progress:', error);
      throw new Error(error.message || 'Failed to update video progress');
    }
  }

  /**
   * Get user's progress for all videos in a book
   * @param {string} userId - User ID
   * @param {string} bookId - Book ID
   * @returns {Promise<Object>} Book progress summary
   */
  async getBookProgress(userId, bookId) {
    try {
      // Check if user has purchased the book
      const purchase = await Purchase.findOne({
        user: userId,
        books: { $in: [bookId] },
        payment_status: { $in: VALID_PURCHASE_STATUSES },
        access_granted: true
      });

      if (!purchase) {
        throw new Error('Book not purchased');
      }

      const book = await Book.findById(bookId).populate({
        path: 'videos',
        select: 'title order duration',
        options: { sort: { order: 1 } }
      });

      if (!book) {
        throw new Error('Book not found');
      }

      // Get progress for all videos
      const progressRecords = await VideoProgress.find({
        user: userId,
        book: bookId
      }).populate('video', 'title order duration');

      // Create progress map
      const progressMap = {};
      progressRecords.forEach(progress => {
        progressMap[progress.video._id.toString()] = progress;
      });

      // Calculate overall statistics
      const totalVideos = book.videos.length;
      const watchedVideos = progressRecords.filter(p => p.completed).length;
      const totalWatchTime = progressRecords.reduce((sum, p) => sum + p.watched_duration, 0);
      const overallPercentage = totalVideos > 0 
        ? Math.round(progressRecords.reduce((sum, p) => sum + p.percentage_watched, 0) / totalVideos)
        : 0;

      return {
        book: {
          id: book._id,
          title: book.title,
          totalVideos: totalVideos
        },
        progress: {
          totalVideos,
          watchedVideos,
          overallPercentage,
          totalWatchTime: Math.round(totalWatchTime / 60), // in minutes
          lastAccessed: purchase.last_accessed
        },
        videos: book.videos.map(video => ({
          ...video.toObject(),
          progress: progressMap[video._id.toString()] || null
        }))
      };
    } catch (error) {
      console.error('Error getting book progress:', error);
      throw new Error(error.message || 'Failed to get book progress');
    }
  }

  /**
   * Get videos for a book with user progress
   * @param {string} bookId - Book ID
   * @param {string} userId - User ID (optional)
   * @returns {Promise<Array>} Videos with progress
   */
  async getBookVideos(bookId, userId = null) {
    try {
      console.log('bookid', bookId);
      const videos = await Video.find({ book: bookId})
        .populate('module', 'title order description')
        .populate('book', 'title course')
        .sort({ order: 1 })
        .lean();
      console.log(videos);

      if (!userId) {
        // Return only preview videos for non-authenticated users
        return videos.filter(v => v.is_preview).map(v => ({
          ...v,
          access_granted: false
        }));
      }

      // Ensure bookId and userId are ObjectIds for correct matching
      const { Types } = require('mongoose');
      const bookObjectId = new Types.ObjectId(bookId);
      const userObjectId = new Types.ObjectId(userId);
      // Check access for authenticated user (Payée or admin access)
      const hasBookAccess = await Purchase.findOne({
        user: userObjectId,
        books: { $in: [bookObjectId] },
        payment_status: { $in: ['Payée', 'accès admin'] },
        access_granted: true
      });

      console.log('Access Query:', {
        user: userObjectId,
        books: [bookObjectId],
        payment_status: ['Payée', 'accès admin'],
        access_granted: true
      });
      console.log('book access', hasBookAccess);

      // Get progress for all videos
      const progressRecords = await VideoProgress.find({
        user: userId,
        book: bookId
      });

      const progressMap = {};
      progressRecords.forEach(progress => {
        progressMap[progress.video.toString()] = progress;
      });

      if (!hasBookAccess) {
        // Only return preview videos if access is not granted
        return videos.filter(v => v.is_preview).map(video => ({
          ...video,
          access_granted: false,
          progress: progressMap[video._id.toString()] || null
        }));
      }
      // Access granted: return all videos
      return videos.map(video => ({
        ...video,
        access_granted: true,
        progress: progressMap[video._id.toString()] || null
      }));
    } catch (error) {
      console.error('Error getting book videos:', error);
      throw new Error('Failed to get book videos');
    }
  }

  /**
   * Update user's video statistics
   * @param {string} userId - User ID
   * @returns {Promise<void>}
   */
  async updateUserVideoStats(userId) {
    try {
      const User = require('../models/user');
      
      const totalWatchedVideos = await VideoProgress.countDocuments({
        user: userId,
        completed: true
      });

      await User.findByIdAndUpdate(userId, {
        total_videos_watched: totalWatchedVideos
      });
    } catch (error) {
      console.error('Error updating user video stats:', error);
    }
  }

  /**
   * Update purchase completion percentage
   * @param {string} userId - User ID
   * @param {string} bookId - Book ID
   * @returns {Promise<void>}
   */
  async updatePurchaseProgress(userId, bookId) {
    try {
      const purchase = await Purchase.findOne({
        user: userId,
        books: { $in: [bookId] },
        payment_status: { $in: VALID_PURCHASE_STATUSES }
      });

      if (!purchase) return;

      const completedVideos = await VideoProgress.countDocuments({
        user: userId,
        book: bookId,
        completed: true
      });

      purchase.videos_watched = completedVideos;
      purchase.last_accessed = new Date();
      await purchase.save();
    } catch (error) {
      console.error('Error updating purchase progress:', error);
    }
  }

  /**
   * Create a new video (Admin only)
   * @param {Object} videoData - Video data
   * @returns {Promise<Object>} Created video
   */
  async createVideo(videoData) {
    try {
      // Validate that the module exists and belongs to the specified book
      const module = await Module.findById(videoData.module);
      if (!module) {
        throw new Error('Module not found');
      }

      if (module.book.toString() !== videoData.book.toString()) {
        throw new Error('Module does not belong to the specified book');
      }

      // Check if order is already taken for this module
      const existingVideo = await Video.findOne({ 
        module: videoData.module, 
        order: videoData.order,
        active: true 
      });
      
      if (existingVideo) {
        throw new Error('Video order already exists for this module');
      }

      // No need to check file access or fetch metadata for public files
      const video = new Video({
        ...videoData,
        thumbnail: `https://drive.google.com/uc?export=view&id=${videoData.google_drive_file_id}`
      });

      await video.save();

      // Update book's video count
      const book = await Book.findById(video.book);
      if (book) {
        book.videos.push(video._id);
        book.total_videos = book.videos.length;
        await book.save();
      }

      return video;
    } catch (error) {
      console.error('Error creating video:', error);
      throw new Error(error.message || 'Failed to create video');
    }
  }

  /**
   * Update a video (Admin only)
   * @param {string} videoId - Video ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated video
   */
  async updateVideo(videoId, updateData) {
    try {
      const video = await Video.findByIdAndUpdate(
        videoId,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      if (!video) {
        throw new Error('Video not found');
      }

      return video;
    } catch (error) {
      console.error('Error updating video:', error);
      throw new Error('Failed to update video');
    }
  }

  /**
   * Delete a video (Admin only)
   * @param {string} videoId - Video ID
   * @returns {Promise<boolean>} Success status
   */
  async deleteVideo(videoId) {
    try {
      const video = await Video.findById(videoId);
      if (!video) {
        throw new Error('Video not found');
      }

      // Delete progress records
      await VideoProgress.deleteMany({ video: videoId });

      // Remove from book's video array
      await Book.findByIdAndUpdate(video.book, {
        $pull: { videos: videoId },
        $inc: { total_videos: -1 }
      });

      await Video.findByIdAndDelete(videoId);
      return true;
    } catch (error) {
      console.error('Error deleting video:', error);
      throw new Error('Failed to delete video');
    }
  }
    async getAllVideos({ skip = 0, limit = 10 } = {}) {
      return await Video.find({})
        .populate('book', 'title')
        .populate('module', 'title order')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();
    }

    async countAllVideos() {
      return await Video.countDocuments({});
    }

      /**
       * Get PDFs for free videos with Google Drive file names
       * Returns array of { videoId, videoTitle, pdfs: [{ id, name, webViewLink }] }
       */
      async getFreePdfs({ skip = 0, limit = 50 } = {}) {
        try {
          const baseQuery = { is_free: true, pdf_files: { $exists: true, $ne: [] } };

          // total matching documents for pagination
          const total = await Video.countDocuments(baseQuery);

          // Find free videos that have pdf_files (paginated)
          const videos = await Video.find(baseQuery)
            .select('title pdf_files')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

          const results = [];

          for (const v of videos) {
            const ids = v.pdf_files || [];

            // Fetch metadata in parallel and handle individual failures
            const settled = await Promise.allSettled(ids.map(id => googleDriveService.getFileMetadata(id)));

            const pdfs = settled.map((s, idx) => {
              const fileId = ids[idx];
              if (s.status === 'fulfilled' && s.value) {
                const meta = s.value;
                return {
                  id: fileId,
                  name: meta.name || fileId,
                  webViewLink: meta.webViewLink || `https://drive.google.com/file/d/${fileId}/view`,
                  mimeType: meta.mimeType || null,
                  thumbnailLink: meta.thumbnailLink || null
                };
              }

              // fallback when metadata not available
              return {
                id: fileId,
                name: fileId,
                webViewLink: `https://drive.google.com/file/d/${fileId}/view`
              };
            }).filter(p => p); // filter out any undefined

            if (pdfs.length > 0) {
              results.push({ videoId: v._id, videoTitle: v.title, pdfs });
            }
          }

          return { results, total };
        } catch (error) {
          console.error('Error in getFreePdfs service:', error);
          throw new Error('Failed to fetch free PDFs');
        }
      }
}

module.exports = new VideoService();
