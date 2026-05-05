const Book = require('../models/book');
const Video = require('../models/video');
const Module = require('../models/module');
const Purchase = require('../models/purchase');
const VideoProgress = require('../models/videoProgress');
const Category = require('../models/category');
const googleDriveService = require('./googleDriveService');
const { connectToDatabase } = require('../config/connect');

class BookService {
  /**
   * Count books matching a query
   */
  async countBooks(query) {
    await this.ensureConnection();
  // Ensure only activated books are counted by default
  if (query && query.activated === undefined) query.activated = true;
  return await Book.countDocuments(query).exec();
  }

  /**
   * Get books matching a query with pagination
   */
  async getBooks(query, skip = 0, limit = 10) {
    await this.ensureConnection();
  // Ensure only activated books are returned by default
  if (query && query.activated === undefined) query.activated = true;
  return await Book.find(query)
      .populate('subject', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();
  }

  /**
   * Get top selling books from purchases (best-books)
   */
  async getTopSellingBooks(skip = 0, limit = 10) {
    await this.ensureConnection();
    // Aggregate purchases to count book sales
    const agg = await Purchase.aggregate([
      { $unwind: "$books" },
      { $group: { _id: "$books", sales: { $sum: 1 } } },
      { $sort: { sales: -1 } },
      { $skip: skip },
      { $limit: limit }
    ]);
    const bookIds = agg.map(b => b._id);
    const books = await Book.find({ _id: { $in: bookIds } })
      .populate('subject', 'name')
      .lean()
      .exec();
    // Attach sales count to each book
    const booksWithSales = books.map(book => {
      const salesObj = agg.find(a => String(a._id) === String(book._id));
      return { ...book, sales: salesObj ? salesObj.sales : 0 };
    });
    // Get total count for pagination
    const totalAgg = await Purchase.aggregate([
      { $unwind: "$books" },
      { $group: { _id: "$books" } },
      { $count: "total" }
    ]);
    const total = totalAgg[0] ? totalAgg[0].total : 0;
    return { books: booksWithSales, total };
  }
  /**
   * Ensure database connection before operations
   */
  async ensureConnection() {
    try {
      await connectToDatabase();
    } catch (error) {
      console.error('Failed to connect to database in BookService:', error);
      throw new Error('Database connection failed');
    }
  }

  /**
   * Get all books with optional filtering
   * @param {Object} filters - Filter options
   * @returns {Promise<Array>} Array of books
   */
  async getAllBooks(filters = {}) {
    try {
      // Ensure database connection
      await this.ensureConnection();

      const {
        subject,
        level,
        featured,
        availability = true,
        includeDeactivated = false,
        page = 1,
        limit = 9,
        sortBy = 'createdAt',
        sortOrder = 'desc',
        search
      } = filters;
console.log(limit)
      const query = { availability };
      // Only filter activated if admin did not request deactivated items
      if (!includeDeactivated) query.activated = true;
      
      if (subject) query.subject = subject;
      if (level) query.level = level;
      if (featured !== undefined) query.featured = featured;
      
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { author: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

      const skip = (page - 1) * limit;

      // Add timeout and optimize query for serverless
      const books = await Book.find(query)
        .populate('subject', 'name')
        .populate('videos', 'title order duration is_preview')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .maxTimeMS(30000) // 30 second timeout
        .lean()
        .exec();

      // Use aggregation for better performance with modules
      const bookIds = books.map(book => book._id);
      const modules = await Module.find({ 
        book: { $in: bookIds }, 
        active: true 
      })
      .select('title order description book')
      .maxTimeMS(15000) // 15 second timeout
      .lean()
      .exec();

      // Group modules by book
      const modulesByBook = modules.reduce((acc, module) => {
        if (!acc[module.book]) acc[module.book] = [];
        acc[module.book].push(module);
        return acc;
      }, {});

      // Attach modules to books
      const booksWithModules = books.map(book => {
        book.modules = modulesByBook[book._id] || [];
        return book;
      });

      // Count with timeout
      const total = await Book.countDocuments(query)
        .maxTimeMS(10000) // 10 second timeout
        .exec();

      return {
        books: booksWithModules,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting books:', error);
      
      // Handle specific timeout errors
      if (error.name === 'MongooseError' && error.message.includes('buffering timed out')) {
        throw new Error('Database connection timeout. Please try again.');
      }
      
      if (error.name === 'MongoTimeoutError' || error.code === 50) {
        throw new Error('Query timeout. Please try again with different filters.');
      }
      
      throw new Error('Failed to fetch books');
    }
  }

  /**
   * Get a single book by ID with user-specific data
   * @param {string} bookId - Book ID
   * @param {string} userId - User ID (optional)
   * @returns {Promise<Object>} Book details
   */
  async getBookById(bookId, userId = null) {
    try {
      // Ensure database connection
      await this.ensureConnection();

      const book = await Book.findById(bookId)
        .populate('subject', 'name')
        .populate({
          path: 'videos',
          select: 'title description order duration thumbnail difficulty tags is_preview',
          options: { sort: { order: 1 } }
        })
        .maxTimeMS(15000) // 15 second timeout
        .lean();

      if (!book) {
        throw new Error('Book not found');
      }

      let userProgress = null;
      let hasPurchased = false;

      if (userId) {
        // Check if user has purchased this book
        const purchase = await Purchase.findOne({
          user: userId,
          books: { $in: [bookId] },
          payment_status: { $in: ['Payée','Acces admin'] },
          access_granted: true
        });

        hasPurchased = !!purchase;

        if (hasPurchased) {
          // Get user's progress for this book
          const progress = await VideoProgress.find({
            user: userId,
            book: bookId
          }).populate('video', 'title order');

          userProgress = {
            totalVideos: book.videos.length,
            watchedVideos: progress.filter(p => p.completed).length,
            overallPercentage: Math.round(
              progress.reduce((sum, p) => sum + p.percentage_watched, 0) / 
              Math.max(book.videos.length, 1)
            ),
            videoProgress: progress
          };
        }
      }

      return {
        ...book,
        hasPurchased,
        userProgress,
        // Hide non-preview videos if user hasn't purchased
        videos: hasPurchased ? book.videos : book.videos.filter(v => v.is_preview)
      };
    } catch (error) {
      console.error('Error getting book:', error);
      throw new Error('Failed to fetch book details');
    }
  }

  /**
   * Create a new book (Admin only)
   * @param {Object} bookData - Book data
   * @returns {Promise<Object>} Created book
   */
  async createBook(bookData) {
    try {
      console.log(bookData)
      const { modules, ...bookFields } = bookData;
      const book = new Book(bookFields);
      await book.save();

      let createdModules = [];
      if (Array.isArray(modules) && modules.length > 0) {
        // Create each module and link to the book
        createdModules = await Promise.all(
          modules.map(moduleData => {
            return Module.create({ ...moduleData, book: book._id });
          })
        );
      }

      // Optionally, you can attach modules to the book object for the response
      const bookWithModules = book.toObject();
      bookWithModules.modules = createdModules;

      return bookWithModules;
    } catch (error) {
      console.error('Error creating book:', error);
      throw new Error('Failed to create book');
    }
  }

  /**
   * Update a book (Admin only)
   * @param {string} bookId - Book ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated book
   */
  async updateBook(bookId, updateData) {
    try {
      // Handle modules update if present
      let modules = updateData.modules;
      delete updateData.modules;

      // Update book fields
      const book = await Book.findByIdAndUpdate(
        bookId,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      ).populate('subject', 'name');

      if (!book) {
        throw new Error('Book not found');
      }

      // If modules are provided, update them
      if (Array.isArray(modules)) {
        const Module = require('../models/module');
        // Get current modules for this book
        const currentModules = await Module.find({ book: bookId });
        const incomingIds = modules.filter(m => m._id).map(m => m._id.toString());

        // Remove modules not present in the update
        for (const mod of currentModules) {
          if (!incomingIds.includes(mod._id.toString())) {
            await Module.findByIdAndDelete(mod._id);
          }
        }

        // Update or create modules
        for (const mod of modules) {
          if (mod._id) {
            // Update existing module
            await Module.findByIdAndUpdate(mod._id, {
              title: mod.title,
              description: mod.description,
              order: mod.order,
              difficulty: mod.difficulty,
              tags: mod.tags,
              prerequisites: mod.prerequisites,
              estimated_duration: mod.estimated_duration
            }, { new: true, runValidators: true });
          } else {
            // Create new module
            await Module.create({
              title: mod.title,
              description: mod.description,
              order: mod.order,
              book: bookId,
              difficulty: mod.difficulty,
              tags: mod.tags,
              prerequisites: mod.prerequisites,
              estimated_duration: mod.estimated_duration
            });
          }
        }
      }

      return book;
    } catch (error) {
      console.error('Error updating book:', error);
      throw new Error('Failed to update book');
    }
  }

  /**
   * Get book structure with modules and videos organized
   * @param {string} bookId - Book ID
   * @param {string} userId - User ID (optional)
   * @returns {Promise<Object>} Book with organized modules and videos
   */
  async getBookStructure(bookId, userId = null) {
    try {
      const book = await Book.findById(bookId)
        .populate('subject', 'name')
        .lean();

      if (!book) {
        throw new Error('Book not found');
      }

      // Check if user has purchased the book
      let hasPurchased = false;
      if (userId) {
        const purchase = await Purchase.findOne({
          user: userId,
          book: bookId,
          payment_status: 'completed',
          access_granted: true
        });
        hasPurchased = !!purchase;
      }

      // Get modules with videos
      const modules = await Module.find({ book: bookId, active: true })
        .sort({ order: 1 })
        .lean();

      // Get all videos for this book
      const videos = await Video.find({ book: bookId, active: true })
        .populate('module', 'title order')
        .sort({ order: 1 })
        .lean();

      // Get user progress if userId is provided
      let userProgress = {};
      if (userId) {
        const progressRecords = await VideoProgress.find({
          user: userId,
          book: bookId
        });
        
        progressRecords.forEach(progress => {
          userProgress[progress.video.toString()] = progress;
        });
      }

      // Organize videos by module
      const moduleMap = {};
      modules.forEach(module => {
        moduleMap[module._id.toString()] = {
          ...module,
          videos: []
        };
      });

      videos.forEach(video => {
        const moduleId = video.module._id.toString();
        if (moduleMap[moduleId]) {
          const videoWithProgress = {
            ...video,
            hasAccess: hasPurchased || video.is_preview,
            progress: userProgress[video._id.toString()] || null
          };

          // Don't include restricted videos for non-purchasers
          if (hasPurchased || video.is_preview) {
            moduleMap[moduleId].videos.push(videoWithProgress);
          }
        }
      });

      // Convert moduleMap back to array and calculate stats
      const modulesWithVideos = Object.values(moduleMap).map(module => {
        const totalVideos = module.videos.length;
        const completedVideos = module.videos.filter(v => 
          v.progress && v.progress.completed
        ).length;
        
        return {
          ...module,
          totalVideos,
          completedVideos,
          progressPercentage: totalVideos > 0 ? Math.round((completedVideos / totalVideos) * 100) : 0
        };
      });

      return {
        ...book,
        modules: modulesWithVideos,
        hasPurchased
      };
    } catch (error) {
      console.error('Get book structure error:', error);
      throw error;
    }
  }

  /**
   * Delete a book (Admin only)
   * @param {string} bookId - Book ID
   * @returns {Promise<boolean>} Success status
   */
  async deleteBook(bookId) {
    try {
      const book = await Book.findById(bookId);
      if (!book) {
        throw new Error('Book not found');
      }

      // Check if there are any purchases for this book
      const purchaseCount = await Purchase.countDocuments({ book: bookId });
      if (purchaseCount > 0) {
        throw new Error('Cannot delete book with existing purchases');
      }

      // Delete associated videos and progress
      await Video.deleteMany({ book: bookId });
      await VideoProgress.deleteMany({ book: bookId });
      
      await Book.findByIdAndDelete(bookId);
      return true;
    } catch (error) {
      console.error('Error deleting book:', error);
      throw new Error('Failed to delete book');
    }
  }

  /**
   * Add a video to a book
   * @param {string} bookId - Book ID
   * @param {Object} videoData - Video data
   * @returns {Promise<Object>} Created video
   */
  async addVideoToBook(bookId, videoData) {
    try {
      const book = await Book.findById(bookId);
      if (!book) {
        throw new Error('Book not found');
      }

      // Verify Google Drive file exists
      const fileExists = await googleDriveService.checkFileAccess(videoData.google_drive_file_id);
      if (!fileExists) {
        throw new Error('Google Drive file not accessible');
      }

      // Get file metadata for duration and thumbnail
      const metadata = await googleDriveService.getFileMetadata(videoData.google_drive_file_id);
      
      const video = new Video({
        ...videoData,
        book: bookId,
        thumbnail: metadata.thumbnailLink
      });

      await video.save();

      // Update book's video list and count
      book.videos.push(video._id);
      book.total_videos = book.videos.length;
      await book.save();

      return video;
    } catch (error) {
      console.error('Error adding video to book:', error);
      throw new Error('Failed to add video to book');
    }
  }

  /**
   * Get featured books for homepage
   * @param {number} limit - Number of books to return
   * @returns {Promise<Array>} Featured books
   */
  async getFeaturedBooks(limit = 6) {
    try {
      // Ensure database connection
      await this.ensureConnection();

  return await Book.find({ featured: true, availability: true, activated: true })
        .populate('subject', 'name')
        .sort({ createdAt: -1 })
        .limit(limit)
        .select('title author price discountPrice cover_image level')
        .maxTimeMS(15000) // 15 second timeout
        .lean()
        .exec();
    } catch (error) {
      console.error('Error getting featured books:', error);
      
      // Handle specific timeout errors
      if (error.name === 'MongooseError' && error.message.includes('buffering timed out')) {
        throw new Error('Database connection timeout. Please try again.');
      }
      
      if (error.name === 'MongoTimeoutError' || error.code === 50) {
        throw new Error('Query timeout. Please try again.');
      }
      
      throw new Error('Failed to fetch featured books');
    }
  }

  /**
   * Get books by subject/category
   * @param {string} subjectId - Subject/Category ID
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Books and pagination
   */
  async getBooksBySubject(subjectId, options = {}) {
    try {
      const { page = 1, limit = 12 } = options;
      const skip = (page - 1) * limit;

      // Find the subject
      const subject = await Category.findById(subjectId).lean();
      let subjectIds = [subjectId];

      // If subject has no parent, find all child subjects
      if (subject && (subject.parent === null || subject.parent === undefined)) {
        const childSubjects = await Category.find({ parent: subjectId }).select('_id').lean();
        if (childSubjects.length > 0) {
          subjectIds = childSubjects.map(s => s._id);
        }
      }

  const query = { subject: { $in: subjectIds }, availability: true, activated: true };

      const books = await Book.find(query)
        .populate('subject', 'name')
        .sort({ featured: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('title author price discountPrice cover_image level course total_videos')
        .lean();

      const total = await Book.countDocuments(query);

      return {
        books,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting books by subject:', error);
      throw new Error('Failed to fetch books by subject');
    }
  }

  /**
   * Get books in a subject that the given user does NOT have access to
   * Excludes free books (price = 0) and books the user already purchased with access_granted
   * @param {string} subjectId
   * @param {string} userId
   * @param {Object} options
   */
  async getBooksUserNoAccess(subjectId, userId, options = {}) {
    try {
      const { page = 1, limit = 12 } = options;
      const skip = (page - 1) * limit;

      // Ensure DB connection
      await this.ensureConnection();

      // Resolve subject and possible child subjects
      const subject = await Category.findById(subjectId).lean();
      let subjectIds = [subjectId];


      // Find books in the subject(s) that are available and not free
      const baseQuery = {
        subject: { $in: subjectIds },
        availability: true,
        activated: true,
        price: { $gt: 0 }
      };

      // Exclude books purchased by the user
      if (userId) {
        // Purchases store an array `books`; gather all purchased book ids
        const purchases = await Purchase.find({ user: userId, payment_status: { $in: ['Payée', 'accès admin'] }, access_granted: true }).select('books').lean();
        const purchasedBookIds = purchases.reduce((acc, p) => {
          if (Array.isArray(p.books)) acc.push(...p.books);
          return acc;
        }, []);

        if (purchasedBookIds.length > 0) {
          baseQuery._id = { $nin: purchasedBookIds };
        }
      }

      const books = await Book.find(baseQuery)
        .populate('subject', 'name')
        .sort({ featured: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('title author price discountPrice cover_image level course total_videos')
        .lean();

      const total = await Book.countDocuments(baseQuery);

      return {
        books,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting books user no access:', error);
      throw new Error('Failed to fetch books for user');
    }
  }

  /**
   * Search books with advanced filters
   * @param {Object} searchParams - Search parameters
   * @returns {Promise<Object>} Search results
   */
  async searchBooks(searchParams) {
    try {
      const {
        query: searchQuery,
        subjects,
        levels,
        priceRange,
        page = 1,
        limit = 12,
        sortBy = 'relevance'
      } = searchParams;

  const mongoQuery = { availability: true, activated: true };

      // Text search
      if (searchQuery) {
        mongoQuery.$or = [
          { title: { $regex: searchQuery, $options: 'i' } },
          { description: { $regex: searchQuery, $options: 'i' } },
          { author: { $regex: searchQuery, $options: 'i' } },
          { tags: { $in: [new RegExp(searchQuery, 'i')] } }
        ];
      }

      // Filter by subjects
      if (subjects && subjects.length > 0) {
        mongoQuery.subject = { $in: subjects };
      }

      // Filter by levels
      if (levels && levels.length > 0) {
        mongoQuery.level = { $in: levels };
      }

      // Price range filter
      if (priceRange) {
        const priceQuery = {};
        if (priceRange.min !== undefined) priceQuery.$gte = priceRange.min;
        if (priceRange.max !== undefined) priceQuery.$lte = priceRange.max;
        mongoQuery.price = priceQuery;
      }

      // Sorting
      let sortOptions = {};
      switch (sortBy) {
        case 'price_asc':
          sortOptions = { price: 1 };
          break;
        case 'price_desc':
          sortOptions = { price: -1 };
          break;
        case 'newest':
          sortOptions = { createdAt: -1 };
          break;
        case 'oldest':
          sortOptions = { createdAt: 1 };
          break;
        case 'title':
          sortOptions = { title: 1 };
          break;
        default: // relevance
          sortOptions = { featured: -1, createdAt: -1 };
      }

      const skip = (page - 1) * limit;

      const books = await Book.find(mongoQuery)
        .populate('subject', 'name')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await Book.countDocuments(mongoQuery);

      return {
        books,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        },
        searchQuery
      };
    } catch (error) {
      console.error('Error searching books:', error);
      throw new Error('Failed to search books');
    }
  }
}

module.exports = new BookService();
