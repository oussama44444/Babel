
const bookService = require('../services/book');
const videoService = require('../services/video');
const notificationService = require('../services/notification');
const Purchase = require('../models/purchase');
const VideoProgress = require('../models/videoProgress');
class BookController {
  /**
   * Get all books with filtering
   */
  async getAllBooks(req, res) {
    try {
      const filters = {
        subject: req.query.subject,
        level: req.query.level,
        featured: req.query.featured,
        availability: req.query.availability,
        page: req.query.page,
        limit: req.query.limit,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder,
        search: req.query.search
      };

      const result = await bookService.getAllBooks(filters);

      res.status(200).json({
        success: true,
        data: result.books,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in getAllBooks:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Admin: Get all books including deactivated ones
   */
  async getAllBooksAdmin(req, res) {
    try {
      const filters = {
        subject: req.query.subject,
        level: req.query.level,
        featured: req.query.featured,
        availability: req.query.availability,
        includeDeactivated: true,
        page: req.query.page,
        limit: req.query.limit,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder,
        search: req.query.search
      };

      const result = await bookService.getAllBooks(filters);

      res.status(200).json({
        success: true,
        data: result.books,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in getAllBooksAdmin:', error);
      res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * Get a single book by ID
   */
  async getBookById(req, res) {
    try {
      const { bookId } = req.params;
      const userId = req.user ? req.user.id : null;

      const book = await bookService.getBookById(bookId, userId);

      res.status(200).json({
        success: true,
        data: book
      });
    } catch (error) {
      console.error('Error in getBookById:', error);
      res.status(error.message === 'Book not found' ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }
  /**
   * Get free books (price = 0)
   */
  async getFreeBooks(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const query = { price: 0, availability: true };
      const total = await bookService.countBooks(query);
      const books = await bookService.getBooks(query, skip, limit);
      res.status(200).json({
        success: true,
        data: books,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error in getFreeBooks:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }
    async getNewBooks(req, res) {
      try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const query = { is_new: true, availability: true };
        const total = await bookService.countBooks(query);
        const books = await bookService.getBooks(query, skip, limit);
        res.status(200).json({
          success: true,
          data: books,
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
          }
        });
      } catch (error) {
        console.error('Error in getNewBooks:', error);
        res.status(500).json({ success: false, message: error.message || 'Internal server error' });
      }
    }

    async getBestBooks(req, res) {
      try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        // Aggregate top selling books from purchases
        const topBooks = await bookService.getTopSellingBooks(skip, limit);
        res.status(200).json({
          success: true,
          data: topBooks.books,
          pagination: {
            page,
            limit,
            total: topBooks.total,
            pages: Math.ceil(topBooks.total / limit)
          }
        });
      } catch (error) {
        console.error('Error in getBestBooks:', error);
        res.status(500).json({ success: false, message: error.message || 'Internal server error' });
      }
    }

  /**
   * Create a new book (Admin only)
   */
async createBook(req, res) {
  try {
    // Ensure at least one image is uploaded to Cloudinary
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one image is required (cover or sample page)."
      });
    }

    // Get Cloudinary URLs from uploaded files
    const imageUrls = req.files.map(file => file.path || file.url); // depends on your imgUpload config

    // Assign cover_image and sample_pages
    const bookData = req.body;
    bookData.cover_image = imageUrls[0]; // First image as cover
    bookData.sample_pages = imageUrls.slice(1); // Rest as sample pages

    // Validate required fields
    const requiredFields = ['title', 'subject','course', 'description', 'price', 'author', 'level', 'cover_image'];
    for (const field of requiredFields) {
      if (!bookData[field]) {
        return res.status(400).json({
          success: false,
          message: `${field} is required`
        });
      }
    }

    // Validate modules array if present
    if (bookData.modules) {
      if (!Array.isArray(bookData.modules)) {
        return res.status(400).json({
          success: false,
          message: 'Modules must be an array.'
        });
      }
      // Check each module for required fields
      for (const [i, module] of bookData.modules.entries()) {
        if (!module.title || !module.description || !module.order) {
          return res.status(400).json({
            success: false,
            message: `Module at index ${i} is missing required fields (title, description, order).`
          });
        }
      }
    }

    // bookData.modules can be an array of module objects
    // Each module should have at least title, description, order
    // Example: modules: [{ title, description, order, ... }]

    const book = await bookService.createBook(bookData);

    // Send notification to interested users
    try {
      await notificationService.notifyNewBook(book._id, book.subject);
    } catch (notifError) {
      console.error('Error sending new book notifications:', notifError);
      // Don't fail the book creation if notification fails
    }

    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      data: book
    });
  } catch (error) {
    console.error('Error in createBook:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
}

/**
 * Update a book (Admin only)
 */
async updateBook(req, res) {
  try {
      const { bookId } = req.params;
      let updateData = req.body;
      // Remove empty strings and empty arrays
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === '' || (Array.isArray(updateData[key]) && updateData[key].length === 0)) {
          delete updateData[key];
        }
      });
      // If an image was uploaded, add its path to updateData
      if (req.file) {
        updateData.cover_image = req.file.path;
        console.log("Image uploaded:", req.file.path);
      }
      const book = await bookService.updateBook(bookId, updateData);

      res.status(200).json({
        success: true,
        message: 'Book updated successfully',
        data: book
      });
    } catch (error) {
      console.error('Error in updateBook:', error);
      res.status(error.message === 'Book not found' ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Delete a book (Admin only)
   */
  async deleteBook(req, res) {
    try {
      const { bookId } = req.params;

      await bookService.deleteBook(bookId);

      res.status(200).json({
        success: true,
        message: 'Book deleted successfully'
      });
    } catch (error) {
      console.error('Error in deleteBook:', error);
      res.status(error.message.includes('not found') ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Add video to book (Admin only)
   */
  async addVideoToBook(req, res) {
    try {
      const { bookId } = req.params;
      const videoData = req.body;

      // Validate required fields
      const requiredFields = ['title','is_new', 'description', 'chapter', 'order', 'google_drive_file_id', 'duration'];
      for (const field of requiredFields) {
        if (!videoData[field]) {
          return res.status(400).json({
            success: false,
            message: `${field} is required`
          });
        }
      }

      const video = await bookService.addVideoToBook(bookId, videoData);

      // Send notification to users who purchased this book
      try {
        await notificationService.notifyNewVideo(video._id, bookId);
      } catch (notifError) {
        console.error('Error sending new video notifications:', notifError);
        // Don't fail the video creation if notification fails
      }

      res.status(201).json({
        success: true,
        message: 'Video added to book successfully',
        data: video
      });
    } catch (error) {
      console.error('Error in addVideoToBook:', error);
      res.status(error.message === 'Book not found' ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get featured books
   */
  async getFeaturedBooks(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 6;
      const books = await bookService.getFeaturedBooks(limit);

      res.status(200).json({
        success: true,
        data: books
      });
    } catch (error) {
      console.error('Error in getFeaturedBooks:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get books by subject/category
   */
  async getBooksBySubject(req, res) {
    try {
      const { subjectId } = req.params;
      const options = {
        page: req.query.page,
        limit: req.query.limit
      };

      const result = await bookService.getBooksBySubject(subjectId, options);

      res.status(200).json({
        success: true,
        data: result.books,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in getBooksBySubject:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get books for a subject that the user does NOT have access to
   * Excludes books that are free or already purchased by the user.
   */
  async getBooksUserNoAccess(req, res) {
    try {
      const { subjectId } = req.params;
      const userId = req.user && req.user._id ? req.user._id : null;
      const options = {
        page: req.query.page,
        limit: req.query.limit
      };

      const result = await bookService.getBooksUserNoAccess(subjectId, userId, options);

      res.status(200).json({
        success: true,
        data: result.books,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in getBooksUserNoAccess:', error);
      res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * Search books with advanced filters
   */
  async searchBooks(req, res) {
    try {
      const searchParams = {
        query: req.query.q,
        subjects: req.query.subjects ? req.query.subjects.split(',') : [],
        levels: req.query.levels ? req.query.levels.split(',') : [],
        priceRange: {
          min: req.query.minPrice ? parseFloat(req.query.minPrice) : undefined,
          max: req.query.maxPrice ? parseFloat(req.query.maxPrice) : undefined
        },
        page: req.query.page,
        limit: req.query.limit,
        sortBy: req.query.sortBy
      };

      const result = await bookService.searchBooks(searchParams);

      res.status(200).json({
        success: true,
        data: result.books,
        pagination: result.pagination,
        searchQuery: result.searchQuery
      });
    } catch (error) {
      console.error('Error in searchBooks:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get book videos with user progress
   */
  async getBookVideos(req, res) {
    try {
      const { bookId } = req.params;
      const userId = req.user ? req.user._id : null;
      console.log(req.user)
      const videos = await videoService.getBookVideos(bookId, userId);

      res.status(200).json({
        success: true,
        data: videos
      });
    } catch (error) {
      console.error('Error in getBookVideos:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get book structure with modules and videos organized
   */
  async getBookStructure(req, res) {
    try {
      const { bookId } = req.params;
      const userId = req.user ? req.user.id : null;

      const bookStructure = await bookService.getBookStructure(bookId, userId);

      res.status(200).json({
        success: true,
        data: bookStructure
      });
    } catch (error) {
      console.error('Error in getBookStructure:', error);
      res.status(error.message === 'Book not found' ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get user's progress for a specific book
   */
  async getBookProgress(req, res) {
    try {
      const { bookId } = req.params;
      const userId = req.user.id;

      const progress = await videoService.getBookProgress(userId, bookId);

      res.status(200).json({
        success: true,
        data: progress
      });
    } catch (error) {
      console.error('Error in getBookProgress:', error);
      res.status(error.message === 'Book not purchased' ? 403 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Toggle book featured status (Admin only)
   */
  async toggleFeatured(req, res) {
    try {
      const { bookId } = req.params;
      const { featured } = req.body;

      const book = await bookService.updateBook(bookId, { featured });

      res.status(200).json({
        success: true,
        message: `Book ${featured ? 'featured' : 'unfeatured'} successfully`,
        data: book
      });
    } catch (error) {
      console.error('Error in toggleFeatured:', error);
      res.status(error.message === 'Book not found' ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Toggle book activation (Admin only)
   */
  async toggleActivated(req, res) {
    try {
      const { bookId } = req.params;
      const { activated } = req.body;

      const book = await bookService.updateBook(bookId, { activated });

      res.status(200).json({
        success: true,
        message: `Book ${activated ? 'activated' : 'deactivated'} successfully`,
        data: book
      });
    } catch (error) {
      console.error('Error in toggleActivated:', error);
      res.status(error.message === 'Book not found' ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get book sales statistics (Admin only)
   */
  async getBookStats(req, res) {
    try {
      const { bookId } = req.params;

      // Get sales statistics
      const salesStats = await Purchase.aggregate([
        { $match: { book: bookId, payment_status: 'completed' } },
        {
          $group: {
            _id: null,
            totalSales: { $sum: 1 },
            totalRevenue: { $sum: '$purchase_price' },
            averageCompletion: { $avg: '$completion_percentage' }
          }
        }
      ]);

      // Get video engagement statistics
      const videoStats = await VideoProgress.aggregate([
        { $match: { book: bookId } },
        {
          $group: {
            _id: '$video',
            viewCount: { $sum: 1 },
            averageProgress: { $avg: '$percentage_watched' },
            completionRate: {
              $avg: { $cond: [{ $eq: ['$completed', true] }, 1, 0] }
            }
          }
        },
        {
          $lookup: {
            from: 'videos',
            localField: '_id',
            foreignField: '_id',
            as: 'videoInfo'
          }
        },
        { $unwind: '$videoInfo' },
        {
          $project: {
            title: '$videoInfo.title',
            order: '$videoInfo.order',
            viewCount: 1,
            averageProgress: 1,
            completionRate: 1
          }
        },
        { $sort: { order: 1 } }
      ]);

      res.status(200).json({
        success: true,
        data: {
          sales: salesStats[0] || { totalSales: 0, totalRevenue: 0, averageCompletion: 0 },
          videoEngagement: videoStats
        }
      });
    } catch (error) {
      console.error('Error in getBookStats:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }
}

module.exports = new BookController();
