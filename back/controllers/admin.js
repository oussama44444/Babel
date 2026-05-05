
const adminService = require("../services/admin");
const bookService = require("../services/book");
const purchaseService = require("../services/purchase");
const notificationService = require("../services/notification");

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const token = await adminService.login(email, password);
    res.status(200).send(token);
  } catch (error) {
    res.status(401).send(error.message);
  }
};

// Educational Platform Admin Functions

/**
 * Get admin dashboard statistics
 */
exports.getDashboardStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Get basic counts
    const User = require('../models/user');
    const Book = require('../models/book');
    const Purchase = require('../models/purchase');
    const Video = require('../models/video');

    const [
      totalUsers,
      totalBooks,
      totalVideos,
      purchaseStats
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Book.countDocuments(),
      Video.countDocuments(),
      purchaseService.getPurchaseStats({ startDate, endDate })
    ]);

    // Recent activity
    const recentPurchases = await Purchase.find({ payment_status: 'completed' })
      .populate('user', 'name email')
      .populate('book', 'title')
      .sort({ purchase_date: -1 })
      .limit(5);

    const recentUsers = await User.find({ role: 'user' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email createdAt education_level');

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalBooks,
          totalVideos,
          ...purchaseStats.overview
        },
        sales: purchaseStats,
        recentActivity: {
          purchases: recentPurchases,
          users: recentUsers
        }
      }
    });
  } catch (error) {
    console.error('Error in getDashboardStats:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
};

/**
 * Get all books for admin management
 */
exports.getAllBooksAdmin = async (req, res) => {
  try {
    const filters = {
      page: req.query.page || 1,
      limit: req.query.limit || 20,
      search: req.query.search,
      subject: req.query.subject,
      level: req.query.level,
      availability: req.query.availability
    };

    const result = await bookService.getAllBooks(filters);

    res.status(200).json({
      success: true,
      data: result.books,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Error in getAllBooksAdmin:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
};

/**
 * Get user management data
 */
exports.getUsersAdmin = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, educationLevel, sortBy = 'createdAt' } = req.query;
    
    const User = require('../models/user');
    
    const query = { role: 'user' };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (educationLevel) {
      query.education_level = educationLevel;
    }

    const skip = (page - 1) * limit;
    
    const users = await User.find(query)
      .select('name email education_level total_books_purchased total_videos_watched createdAt last_login verified')
      .sort({ [sortBy]: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error in getUsersAdmin:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
};

/**
 * Get detailed user information
 */
exports.getUserDetails = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const User = require('../models/user');
    const Purchase = require('../models/purchase');
    const VideoProgress = require('../models/videoProgress');
    
    const user = await User.findById(userId)
      .populate('preferred_subjects', 'name');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's purchases
    const purchases = await Purchase.find({ user: userId })
      .populate('book', 'title author cover_image')
      .sort({ purchase_date: -1 });

    // Get user's video progress summary
    const videoStats = await VideoProgress.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalVideosWatched: { $sum: 1 },
          totalWatchTime: { $sum: '$watched_duration' },
          averageProgress: { $avg: '$percentage_watched' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        user,
        purchases,
        videoStats: videoStats[0] || {
          totalVideosWatched: 0,
          totalWatchTime: 0,
          averageProgress: 0
        }
      }
    });
  } catch (error) {
    console.error('Error in getUserDetails:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
};

/**
 * Grant free access to a book for a user
 */
exports.grantBookAccess = async (req, res) => {
  try {
    const { userId, bookId, expiresAt, reason } = req.body;

    if (!userId || !bookId) {
      return res.status(400).json({
        success: false,
        message: 'User ID and Book ID are required'
      });
    }

    const options = {
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      reason: reason || 'Admin granted access'
    };

    const purchase = await purchaseService.grantAccess(userId, bookId, options);

    res.status(201).json({
      success: true,
      message: 'Access granted successfully',
      data: purchase
    });
  } catch (error) {
    console.error('Error in grantBookAccess:', error);
    res.status(error.message.includes('already has access') ? 409 : 
               error.message.includes('not found') ? 404 : 500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
};

/**
 * Get analytics data
 */
exports.getAnalytics = async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    let startDate;
    switch (period) {
      case '7d':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    const endDate = new Date();

    const [purchaseStats, userStats] = await Promise.all([
      purchaseService.getPurchaseStats({ startDate, endDate }),
      getUserAnalytics(startDate, endDate)
    ]);

    res.status(200).json({
      success: true,
      data: {
        period,
        dateRange: { startDate, endDate },
        purchases: purchaseStats,
        users: userStats
      }
    });
  } catch (error) {
    console.error('Error in getAnalytics:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
};

// Helper function for user analytics
async function getUserAnalytics(startDate, endDate) {
  const User = require('../models/user');
  
  const newUsers = await User.countDocuments({
    role: 'user',
    createdAt: { $gte: startDate, $lte: endDate }
  });

  const activeUsers = await User.countDocuments({
    role: 'user',
    last_login: { $gte: startDate, $lte: endDate }
  });

  const usersByLevel = await User.aggregate([
    { $match: { role: 'user', createdAt: { $gte: startDate, $lte: endDate } } },
    { $group: { _id: '$education_level', count: { $sum: 1 } } }
  ]);

  return {
    newUsers,
    activeUsers,
    usersByLevel
  };
}

// Keep existing admin functions
exports.add = async (req, res) => {
  try {
    const userData = req.body;
    const savedUser = await adminService.add(userData);
    res.status(201).json(savedUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};
exports.getAllUsers = async (req, res) => {
  try {
    // Pass query params for pagination, search, etc.
    const users = await adminService.getAllUsers(req.query);
    res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching users:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
exports.modifyReport = async (req, res) => {
  try {
    const reportId = req.params.id;
    const providerData = req.body;
    const updatedReport = await adminService.updateReportById(
      reportId,
      providerData
    );
    res.status(200).json(updatedReport);
  } catch (error) {
    console.error("Error updating report:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.deleteReportById = async (req, res) => {
  try {
    const reportId = req.params.id;
    const deletedReport = await adminService.deleteReportById(reportId);
    res.status(200).json(deletedReport);
  } catch (error) {
    console.error("Error deleting report by ID:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
exports.createadmin = async (req, res) => {
  try {
    const result = await adminService.createadmin(req.body, res);
  } catch (error) {
    console.error(error);
  }
};

exports.addprovider = async (req, res) => {
  try {
    const providerData = req.body;
    console.log(providerData);

    const imagePath = req.file ? req.file.path : null;
    if (!imagePath) {
      return res.status(400).json({ error: "please Image is required" });
    }

    const savedprovider = await adminService.addprovider({
      ...providerData,
      image: imagePath,
    });
    res.status(201).json(savedprovider);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};




exports.getbyid = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await adminService.getbyid(id);
    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching user by ID:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.getbyemail = async (req, res) => {
  try {
    const email = req.params.email;
    const user = await adminService.getbyemail(email);
    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching user by email:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.deletebyid = async (req, res) => {
  try {
    const id = req.params.id;
    const deletedUser = await adminService.deletebyid(id);
    res.status(200).json(deletedUser);
  } catch (error) {
    console.error("Error deleting user by ID:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.deletebyemail = async (req, res) => {
  try {
    const email = req.params.email;
    const deletedUser = await adminService.deletebyemail(email);
    res.status(200).json(deletedUser);
  } catch (error) {
    console.error("Error deleting user by email:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.updatebyid = async (req, res) => {
  try {
    const id = req.params.id;
    const newData = req.body;
    const updatedUser = await adminService.updatebyid(id, newData);
    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Error updating user by ID:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};



exports.getallReports = async (req, res) => {
  try {
    const reports = await adminService.getallReports();
    res.status(200).json(reports);
  } catch (error) {
    console.error("Error fetching reports:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.getReportById = async (req, res) => {
  const { id } = req.params;
  try {
    const report = await adminService.getReportById(id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }
    res.status(200).json({
      report,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "An error occurred while fetching the report.",
    });
  }
};
exports.forgetPassword = async (req, res) => {
    try {
        await adminService.forgetPassword(req.body.email);
        res.status(200).json({ message: "Password reset email sent to admin." });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.resetPassword = async (req, res) => {
  try {
    // Call forgetPassword before resetting, as requested
  const result = await adminService.forgetPassword(req.body.email);
  const token = result.token;
  console.log(token)
  await adminService.resetPassword(req.body.newPassword,token, );
  res.status(200).json({ message: "Admin password has been reset." });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Admin update profile controller
exports.updateProfile = async (req, res) => {
  try {
    const adminId = req.adminId;
    const updateData = { ...req.body };

    // If an image was uploaded, add its path to updateData
    if (req.file) {
      updateData.image = req.file.path;
      console.log("Image uploaded:", req.file.path);
    }

    const updatedAdmin = await adminService.updateProfile(adminId, updateData);
    if (!updatedAdmin) {
      return res.status(404).json({ error: "Admin not found" });
    }
    res.status(200).json({ message: "Profile updated successfully", admin: updatedAdmin });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};