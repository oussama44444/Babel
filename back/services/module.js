const Module = require('../models/module');
const Video = require('../models/video');
const VideoProgress = require('../models/videoProgress');
const Book = require('../models/book');

class ModuleService {
  /**
   * Get all modules with optional filtering
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} Object with modules and pagination
   */
  async getAllModules(filters = {}) {
    try {
      const {
        book,
        difficulty,
        active = true,
        page = 1,
        limit = 20,
        sortBy = 'order',
        sortOrder = 'asc',
        search
      } = filters;

      const query = { active };
      
      if (book) query.book = book;
      if (difficulty) query.difficulty = difficulty;
      
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

      const skip = (page - 1) * limit;

      const modules = await Module.find(query)
        .populate('book', 'title level')
        .populate('prerequisites', 'title order')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Module.countDocuments(query);

      return {
        modules,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      };
    } catch (error) {
      console.error('Get all modules error:', error);
      throw error;
    }
  }

  /**
   * Get modules by book ID
   * @param {string} bookId - Book ID
   * @returns {Promise<Array>} Array of modules
   */
  async getModulesByBook(bookId) {
    try {
      const modules = await Module.find({ book: bookId, active: true })
        .populate('prerequisites', 'title order')
        .sort({ order: 1 });

      return modules;
    } catch (error) {
      console.error('Get modules by book error:', error);
      throw error;
    }
  }

  /**
   * Get module by ID
   * @param {string} id - Module ID
   * @returns {Promise<Object>} Module object
   */
  async getModuleById(id) {
    try {
      const module = await Module.findById(id)
        .populate('book', 'title level cover_image')
        .populate('prerequisites', 'title order');

      return module;
    } catch (error) {
      console.error('Get module by ID error:', error);
      throw error;
    }
  }

  /**
   * Create new module
   * @param {Object} moduleData - Module data
   * @returns {Promise<Object>} Created module
   */
  async createModule(moduleData) {
    try {
      // Validate that the book exists
      const book = await Book.findById(moduleData.book);
      if (!book) {
        const error = new Error('Book not found');
        error.status = 404;
        throw error;
      }

      // Check if order is already taken for this book
      if (moduleData.order) {
        const existingModule = await Module.findOne({ 
          book: moduleData.book, 
          order: moduleData.order,
          active: true 
        });
        
        if (existingModule) {
          const error = new Error('Module order already exists for this book');
          error.status = 400;
          throw error;
        }
      } else {
        // Auto-assign order if not provided
        const lastModule = await Module.findOne({ book: moduleData.book, active: true })
          .sort({ order: -1 });
        moduleData.order = lastModule ? lastModule.order + 1 : 1;
      }

      const module = new Module(moduleData);
      await module.save();

      return await this.getModuleById(module._id);
    } catch (error) {
      console.error('Create module error:', error);
      throw error;
    }
  }

  /**
   * Update module
   * @param {string} id - Module ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated module
   */
  async updateModule(id, updateData) {
    try {
      // If updating order, check for conflicts
      if (updateData.order) {
        const currentModule = await Module.findById(id);
        if (!currentModule) {
          return null;
        }

        if (currentModule.order !== updateData.order) {
          const existingModule = await Module.findOne({ 
            book: currentModule.book, 
            order: updateData.order,
            active: true,
            _id: { $ne: id }
          });
          
          if (existingModule) {
            const error = new Error('Module order already exists for this book');
            error.status = 400;
            throw error;
          }
        }
      }

      const module = await Module.findByIdAndUpdate(
        id,
        { ...updateData, updatedAt: Date.now() },
        { new: true, runValidators: true }
      );

      if (!module) {
        return null;
      }

      return await this.getModuleById(id);
    } catch (error) {
      console.error('Update module error:', error);
      throw error;
    }
  }

  /**
   * Delete module (soft delete)
   * @param {string} id - Module ID
   * @returns {Promise<Object>} Deleted module
   */
  async deleteModule(id) {
    try {
      // Check if there are videos in this module
      const videosCount = await Video.countDocuments({ module: id, active: true });
      if (videosCount > 0) {
        const error = new Error('Cannot delete module with existing videos');
        error.status = 400;
        throw error;
      }

      const module = await Module.findByIdAndUpdate(
        id,
        { active: false, updatedAt: Date.now() },
        { new: true }
      );

      return module;
    } catch (error) {
      console.error('Delete module error:', error);
      throw error;
    }
  }

  /**
   * Reorder modules within a book
   * @param {string} bookId - Book ID
   * @param {Array} moduleOrders - Array of {moduleId, newOrder}
   * @returns {Promise<Array>} Updated modules
   */
  async reorderModules(bookId, moduleOrders) {
    try {
      const updatePromises = moduleOrders.map(({ moduleId, newOrder }) =>
        Module.findOneAndUpdate(
          { _id: moduleId, book: bookId },
          { order: newOrder, updatedAt: Date.now() },
          { new: true }
        )
      );

      const updatedModules = await Promise.all(updatePromises);
      
      // Filter out null results (modules not found)
      const validUpdates = updatedModules.filter(module => module !== null);
      
      if (validUpdates.length !== moduleOrders.length) {
        const error = new Error('Some modules were not found');
        error.status = 404;
        throw error;
      }

      return validUpdates;
    } catch (error) {
      console.error('Reorder modules error:', error);
      throw error;
    }
  }

  /**
   * Get module progress for a user
   * @param {string} moduleId - Module ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Module progress
   */
  async getModuleProgress(moduleId, userId) {
    try {
      const module = await Module.findById(moduleId);
      if (!module) {
        const error = new Error('Module not found');
        error.status = 404;
        throw error;
      }

      // Get all videos in this module
      const videos = await Video.find({ module: moduleId, active: true });
      const totalVideos = videos.length;

      if (totalVideos === 0) {
        return {
          module,
          totalVideos: 0,
          completedVideos: 0,
          progressPercentage: 0,
          videoProgress: []
        };
      }

      // Get user's video progress for this module
      const videoProgress = await VideoProgress.find({
        user: userId,
        video: { $in: videos.map(v => v._id) }
      }).populate('video', 'title order duration');

      const completedVideos = videoProgress.filter(vp => vp.completed).length;
      const progressPercentage = Math.round((completedVideos / totalVideos) * 100);

      return {
        module,
        totalVideos,
        completedVideos,
        progressPercentage,
        videoProgress
      };
    } catch (error) {
      console.error('Get module progress error:', error);
      throw error;
    }
  }

  /**
   * Get videos by module ID
   * @param {string} moduleId - Module ID
   * @param {string} userId - User ID (for access control)
   * @returns {Promise<Array>} Array of videos
   */
  async getVideosByModule(moduleId, userId = null) {
    try {
      const module = await Module.findById(moduleId);
      if (!module) {
        const error = new Error('Module not found');
        error.status = 404;
        throw error;
      }

      let videos = await Video.find({ module: moduleId, active: true })
        .populate('book', 'title')
        .populate('module', 'title')
        .sort({ order: 1 });

      // If userId is provided, include progress information
      if (userId) {
        const videoIds = videos.map(v => v._id);
        const progressData = await VideoProgress.find({
          user: userId,
          video: { $in: videoIds }
        });

        const progressMap = progressData.reduce((acc, progress) => {
          acc[progress.video.toString()] = progress;
          return acc;
        }, {});

        videos = videos.map(video => ({
          ...video.toObject(),
          userProgress: progressMap[video._id.toString()] || null
        }));
      }

      return videos;
    } catch (error) {
      console.error('Get videos by module error:', error);
      throw error;
    }
  }

  /**
   * Get modules with video counts
   * @param {string} bookId - Book ID
   * @returns {Promise<Array>} Modules with video counts
   */
  async getModulesWithVideoCounts(bookId) {
    try {
      const modules = await Module.aggregate([
        { $match: { book: bookId, active: true } },
        {
          $lookup: {
            from: 'videos',
            localField: '_id',
            foreignField: 'module',
            as: 'videos'
          }
        },
        {
          $addFields: {
            videoCount: { $size: '$videos' },
            totalDuration: { $sum: '$videos.duration' }
          }
        },
        { $sort: { order: 1 } },
        {
          $project: {
            videos: 0 // Remove the videos array from output
          }
        }
      ]);

      return modules;
    } catch (error) {
      console.error('Get modules with video counts error:', error);
      throw error;
    }
  }
}

module.exports = new ModuleService();
