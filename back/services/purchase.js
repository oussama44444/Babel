// ...existing code...
const express = require('express');
const router = express.Router();
module.exports = router;
const Purchase = require('../models/purchase');
const Book = require('../models/book');
const User = require('../models/user');
const Notification = require('../models/notification');
const notificationService = require('./notification');

class PurchaseService {
  /**
   * Revoke access to books for a user (Admin only)
   * @param {string} userId - User ID
   * @param {Array<string>} bookIds - Array of Book IDs
   * @param {Object} options - Additional options (reason)
   * @returns {Promise<Object>} Result of revocation
   */
  async revokeAccess(userId, bookIds, options = {}) {
    try {
      // Find all purchases for this user and these books with access_granted: true
      const purchases = await Purchase.find({
        user: userId,
        books: { $in: bookIds },
        access_granted: true
      });
      if (!purchases.length) {
        throw new Error('No active access found for these books');
      }
      // Revoke access for each purchase
      const reason = options.reason || 'Admin revoked access';
      const results = [];
      for (const purchase of purchases) {
        // Remove the bookIds from the books array
        purchase.books = purchase.books.filter(book => !bookIds.includes(book._id?.toString() || book.toString()));
        purchase.access_granted = false;
        purchase.notes = reason;
        await purchase.save();
        // Send notification for each book in this purchase
        for (const book of purchase.books) {
          if (bookIds.includes(book._id?.toString() || book.toString())) {
            await notificationService.createNotification({
              user: userId,
              title: 'Access Revoked',
              message: `Your access to "${book.title || book}" has been revoked by the admin.`,
              type: 'system',
              book: book._id || book,
              priority: 'high'
            });
          }
        }
        results.push(purchase);
      }
      return results;
    } catch (error) {
      console.error('Error revoking access:', error);
      throw new Error(error.message || 'Failed to revoke access');
    }
  }
  /**
   * Update a purchase by id
   * @param {String} purchaseId - Purchase id
   * @param {Object} updateData - Fields to update
   * @returns {Promise<Object>} Updated purchase
   */
  async updatePaymentStatus(purchaseId, payment_status, options = {}) {
    try {
      // Get the old purchase to compare status
      const oldPurchase = await Purchase.findById(purchaseId)
        .populate('books', 'title author cover_image total_videos price discountPrice')
        .populate('user', 'name email notification_preferences');
      if (!oldPurchase) {
        throw new Error('Purchase not found');
      }
      // Only update if status is actually changing
      if (oldPurchase.payment_status === payment_status) {
        return oldPurchase;
      }
      let updateFields = { payment_status };
      // Set access_granted for Payée or Remboursée
      if (payment_status === 'Payée') {
        updateFields.access_granted = true;
        if (options.transactionId) {
          updateFields.transaction_id = options.transactionId;
        }
      } else if (payment_status === 'Remboursée' || payment_status === 'Échouée') {
        updateFields.access_granted = false;
        updateFields.notes = options.reason ? `Remboursée: ${options.reason}` : 'Remboursée';
      }
      const updated = await Purchase.findByIdAndUpdate(
        purchaseId,
        updateFields,
        { new: true }
      );
      // Update user's books_purchased depending on French payment_status
      if (updated.user && Array.isArray(updated.books)) {
        if (payment_status === 'Payée' && oldPurchase.payment_status !== 'Payée') {
          await User.findByIdAndUpdate(updated.user, {
            $inc: { total_books_purchased: updated.books.length },
            $addToSet: { books_purchased: { $each: updated.books } }
          });
          // Send purchase confirmation notification for each book
          for (const book of oldPurchase.books) {
            await notificationService.createNotification({
              user: updated.user,
              title: 'Achat confirmé !',
              message: `Vous avez maintenant accès à "${book.title}" et à toutes ses vidéos de correction.`,
              type: 'purchase_confirmation',
              book: book._id,
              purchase: updated._id,
              action_url: `/dashboard/books/${book._id}`
            });
          }
        } else if ((payment_status === 'Remboursée' || payment_status === 'Échouée') &&
                   oldPurchase.payment_status !== 'Remboursée' && oldPurchase.payment_status !== 'Échouée') {
          await User.findByIdAndUpdate(updated.user, {
            $inc: { total_books_purchased: -updated.books.length },
            $pull: { books_purchased: { $in: updated.books } }
          });
          // Send refund notification for each book
          if (payment_status === 'Remboursée') {
            for (const book of oldPurchase.books) {
              await notificationService.createNotification({
                user: updated.user,
                title: 'Achat remboursé',
                message: `Votre achat de "${book.title}" a été remboursé. L'accès a été révoqué.`,
                type: 'system',
                book: book._id,
                priority: 'high'
              });
            }
          }
        }
      }
      return updated;
    } catch (error) {
      throw new Error('Error updating purchase: ' + error.message);
    }
  }
  /**
   * Create a new purchase
   * @param {Object} purchaseData - Purchase data
   * @returns {Promise<Object>} Created purchase
   */
  async createPurchase(purchaseData) {
    try {
      const { userId, bookIds, packId, deviceInfo, address } = purchaseData;
      console.log('Creating purchase with data:', purchaseData);
      let books = [];
      let finalBookIds = [];
      let totalPrice = 0;
      let totalVideos = 0;
      let purchaseType = 'books';

      if (packId) {
        // Purchase a pack
        const Pack = require('../models/pack');
        const pack = await Pack.findById(packId).populate('books');
        
        if (!pack) {
          throw new Error('Pack not found');
        }
        
        if (!pack.availability) {
          throw new Error('Pack is not available for purchase');
        }

        books = pack.books;
        finalBookIds = pack.books.map(book => book._id);
        totalPrice = pack.discountPrice || pack.price;
        totalVideos = pack.total_videos;
        purchaseType = 'pack';
      } else if (bookIds && bookIds.length > 0) {
        // Purchase individual books
        books = await Book.find({ _id: { $in: bookIds } });
        if (books.length !== bookIds.length) {
          throw new Error('One or more books not found');
        }
        
        for (const book of books) {
          if (!book.availability) {
            throw new Error(`Book ${book.title} is not available for purchase`);
          }
        }

        finalBookIds = bookIds;
        totalPrice = books.reduce((sum, book) => sum + (book.discountPrice || book.price), 0);
        totalVideos = books.reduce((sum, book) => sum + (book.total_videos || 0), 0);
        purchaseType = 'books';
      } else {
        throw new Error('Either bookIds or packId must be provided');
      }

      // Check if user already owns any of these books
      const existingPurchase = await Purchase.findOne({
        user: userId,
        books: { $in: finalBookIds },
        payment_status: { $in: ['Payée', 'En attente','accès admin'] }
      });
      if (existingPurchase) {
        throw new Error('One or more books already purchased or purchase pending');
      }

      // Add shipping fee for individual books only
      if (purchaseType === 'books') {
        totalPrice = totalPrice + 7;
      }
      totalPrice = parseFloat(totalPrice.toFixed(2));

      // Create purchase record
      const purchase = new Purchase({
        user: userId,
        books: finalBookIds,
        purchase_price: totalPrice,
        payment_method: 'cash',
        address: address,
        total_videos: totalVideos,
        device_info: deviceInfo,
        payment_status: 'En attente',
        ...(packId && { pack: packId }) // Add pack reference if it's a pack purchase
      });

      await purchase.save();

      return await Purchase.findById(purchase._id)
        .populate('books', 'title author cover_image')
        .populate('user', 'name email')
        .populate('pack', 'name');
    } catch (error) {
      console.error('Error creating purchase:', error);
      throw new Error(error.message || 'Failed to create purchase');
    }
  }

  /**
   * Complete a purchase (after successful payment)
   * @param {string} purchaseId - Purchase ID
   * @param {string} transactionId - Payment transaction ID
   * @returns {Promise<Object>} Updated purchase
   */
  async completePurchase(purchaseId, transactionId) {
    try {
      const purchase = await Purchase.findById(purchaseId)
        .populate('books', 'title author')
        .populate('user', 'name email notification_preferences');

      if (!purchase) {
        throw new Error('Purchase not found');
      }

      if (purchase.payment_status === 'completed') {
        throw new Error('Purchase already completed');
      }

      // Update purchase status
      purchase.payment_status = 'completed';
      purchase.access_granted = true;
      purchase.transaction_id = transactionId;
      await purchase.save();

      // Update user's purchase count
      await User.findByIdAndUpdate(purchase.user._id, {
        $inc: { total_books_purchased: purchase.books.length },
        $addToSet: { books_purchased: { $each: purchase.books } }
      });
      // Send purchase confirmation notification for each book
      for (const book of purchase.books) {
        await notificationService.createNotification({
          user: purchase.user._id,
          title: 'Purchase Confirmed!',
          message: `You now have access to "${book.title}" and all its correction videos.`,
          type: 'purchase_confirmation',
          book: book._id,
          purchase: purchase._id,
          action_url: `/dashboard/books/${book._id}`
        });
      }

      return purchase;
    } catch (error) {
      console.error('Error completing purchase:', error);
      throw new Error(error.message || 'Failed to complete purchase');
    }
  }

  /**
   * Get user's purchase history
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Purchase history
   */
  async getUserPurchasesHistory(userId, options = {}) {
    try {
      const { page = 1, limit = 10 } = options;
      // Only get purchases with access_granted true
      const purchases = await Purchase.find({ user: userId, access_granted: true })
        .populate('books', 'title author course cover_image level subject total_videos')
        .lean();

      // Flatten all books from purchases, filter out duplicates by _id
      const bookMap = new Map();
      purchases.forEach(purchase => {
        if (Array.isArray(purchase.books)) {
          purchase.books.forEach(book => {
            if (book && book._id && !bookMap.has(book._id.toString())) {
              bookMap.set(book._id.toString(), book);
            }
          });
        }
      });
      const uniqueBooks = Array.from(bookMap.values());

      // Pagination logic for books
      const total = uniqueBooks.length;
      const start = (page - 1) * limit;
      const paginatedBooks = uniqueBooks.slice(start, start + limit);

      return {
        purchases: paginatedBooks,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting user purchases:', error);
      throw new Error('Failed to get purchase history');
    }
  }

    async getUserPurchases(userId, options = {}) {
    try {
      const { page = 1, limit = 10, status } = options;
      
      const query = { user: userId };
      if (status) {
        query.payment_status = status;
      }

      const skip = (page - 1) * limit;

      const purchases = await Purchase.find(query)
        .populate('books', 'title author cover_image level total_videos')
        .sort({ purchase_date: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await Purchase.countDocuments(query);

      const purchasesWithShortId = purchases.map(p => ({
        ...p,
        shortId: p.transaction_id ? p.transaction_id.slice(-6) : p._id.toString().slice(-6)
      }));
      return {
        purchases: purchasesWithShortId,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting user purchases:', error);
      throw new Error('Failed to get purchase history');
    }
  }
  /**
   * Get all purchases (Admin only)
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} All purchases with pagination
   */
  async getAllPurchases(filters = {}) {
    try {
      const {
        status,
        bookId,
        shortId,
        userId,
        name,
        dateFrom,
        dateTo,
        page = 1,
        limit = 10,
        sortBy = 'purchase_date',
        sortOrder = 'desc'
      } = filters;

  let query = {};
  query.payment_status = { $nin: ['accès admin'] };
      if (status) query.payment_status = status;
      if (bookId) query.book = bookId;
      if (userId) query.user = userId;
      if (dateFrom || dateTo) {
        query.purchase_date = {};
        if (dateFrom) query.purchase_date.$gte = new Date(dateFrom);
        if (dateTo) query.purchase_date.$lte = new Date(dateTo);
      }

      let purchases = [];
      let total = 0;
      if (name || shortId) {
        const matchStage = { $match: query };
        const lookupUserStage = {
          $lookup: {
            from: 'users',
            localField: 'user',
            foreignField: '_id',
            as: 'user'
          }
        };
        const unwindUserStage = { $unwind: '$user' };
        const lookupBooksStage = {
          $lookup: {
            from: 'books',
            localField: 'books',
            foreignField: '_id',
            as: 'books'
          }
        };
        const matchStages = [];
        if (name) matchStages.push({ $match: { 'user.name': { $regex: name, $options: 'i' } } });
        if (shortId) matchStages.push({ $match: { $expr: { $or: [
            { $regexMatch: { input: { $substr: [ { $ifNull: ['$transaction_id', { $toString: '$_id' }] }, { $subtract: [ { $strLenCP: { $ifNull: ['$transaction_id', { $toString: '$_id' }] } }, 6 ] }, 6 ] }, regex: shortId, options: 'i' } },
            { $regexMatch: { input: { $substr: [ { $toString: '$_id' }, { $subtract: [ { $strLenCP: { $toString: '$_id' } }, 6 ] }, 6 ] }, regex: shortId, options: 'i' } }
          ] } } });
        const sortStage = { $sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 } };
        const skipStage = { $skip: Number(page - 1) * Number(limit) };
        const limitStage = { $limit: Number(limit) };
        const projectStage = {
          $project: {
            user: 1,
            books: {
              $map: {
                input: '$books',
                as: 'book',
                in: {
                  _id: '$$book._id',
                  title: '$$book.title',
                  author: '$$book.author',
                  cover_image: '$$book.cover_image',
                  price: '$$book.price',
                  discountPrice: '$$book.discountPrice',
                  total_videos: '$$book.total_videos'
                }
              }
            },
            purchase_price: 1,
            payment_status: 1,
            transaction_id: 1,
            purchase_date: 1,
            device_info: 1,
            total_videos: 1,
            _id: 1
          }
        };
        const pipeline = [matchStage, lookupUserStage, unwindUserStage, lookupBooksStage, ...matchStages, sortStage, skipStage, limitStage, projectStage];
        purchases = await Purchase.aggregate(pipeline);
        // Get total count for pagination
        const countPipeline = [matchStage, lookupUserStage, unwindUserStage, ...matchStages, { $count: 'total' }];
        const countResult = await Purchase.aggregate(countPipeline);
        total = countResult[0]?.total || 0;
      } else {
        purchases = await Purchase.find(query)
          .populate('user', 'name email phonenumber')
          .populate('books', 'title author price')
          .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
          .skip(Number(page - 1) * Number(limit))
          .limit(Number(limit))
          .lean();
        total = await Purchase.countDocuments(query);
      }

      const purchasesWithShortId = purchases.map(p => ({
        ...p,
        shortId: p.transaction_id ? p.transaction_id.slice(-6) : p._id.toString().slice(-6)
      }));

      // Calculate statistics
      const stats = await Purchase.aggregate([
        { $match: query },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$purchase_price' },
            totalPurchases: { $sum: 1 },
            completedPurchases: {
              $sum: { $cond: [{ $eq: ['$payment_status', 'Payée'] }, 1, 0] }
            }
          }
        }
      ]);

      return {
          purchases: purchasesWithShortId,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        },
        stats: stats[0] || { totalRevenue: 0, totalPurchases: 0, completedPurchases: 0 }
      };
    } catch (error) {
      console.error('Error getting all purchases:', error);
      throw new Error('Failed to get purchases');
    }
  }

  /**
   * Check if user has purchased a specific book
   * @param {string} userId - User ID
   * @param {string} bookId - Book ID
   * @returns {Promise<Object|null>} Purchase details or null
   */
  async checkPurchase(userId, bookId) {
    try {
      const purchase = await Purchase.findOne({
        user: userId,
        book: bookId,
        payment_status: 'completed',
        access_granted: true
      }).populate('book', 'title');

      return purchase;
    } catch (error) {
      console.error('Error checking purchase:', error);
      throw new Error('Failed to check purchase status');
    }
  }

  /**
   * Refund a purchase (Admin only)
   * @param {string} purchaseId - Purchase ID
   * @param {string} reason - Refund reason
   * @returns {Promise<Object>} Updated purchase
   */
  async refundPurchase(purchaseId, reason) {
    try {
      const purchase = await Purchase.findById(purchaseId)
        .populate('user', 'name email')
        .populate('book', 'title');

      if (!purchase) {
        throw new Error('Purchase not found');
      }

      if (purchase.payment_status !== 'completed') {
        throw new Error('Can only refund completed purchases');
      }

      // Update purchase status
      purchase.payment_status = 'refunded';
      purchase.access_granted = false;
      purchase.notes = `Refunded: ${reason}`;
      await purchase.save();

      // Update user's purchase count
      await User.findByIdAndUpdate(purchase.user._id, {
        $inc: { total_books_purchased: -1 }
      });

      // Send refund notification
      await notificationService.createNotification({
        user: purchase.user._id,
        title: 'Purchase Refunded',
        message: `Your purchase of "${purchase.book.title}" has been refunded. Access has been revoked.`,
        type: 'system',
        book: purchase.book._id,
        priority: 'high'
      });

      return purchase;
    } catch (error) {
      console.error('Error refunding purchase:', error);
      throw new Error(error.message || 'Failed to refund purchase');
    }
  }

  /**
   * Grant access to a book (Admin only - for promotional purposes)
   * @param {string} userId - User ID
   * @param {string} bookId - Book ID
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Created purchase
   */
  async grantAccess(userId, bookId, options = {}) {
    try {
      const { expiresAt, reason = 'Admin granted access' } = options;

      // Accept bookId as array or single value
      const bookIds = Array.isArray(bookId) ? bookId : [bookId];

      // Validate all books
      const books = await Book.find({ _id: { $in: bookIds } });
      if (books.length !== bookIds.length) {
        throw new Error('One or more books not found');
      }

      // Check if user already has access to any of these books
      const existingPurchase = await Purchase.findOne({
        user: userId,
        books: { $in: bookIds },
        access_granted: true
      });
      if (existingPurchase) {
        throw new Error('User already has access to one or more selected books');
      }

      // Calculate total videos for all books
      const totalVideos = books.reduce((sum, book) => sum + (book.total_videos || 0), 0);

      const purchase = new Purchase({
        user: userId,
        books: bookIds,
        purchase_price: 0, // Free access
        payment_method: 'admin_grant',
        payment_status: 'accès admin',
        access_granted: true,
        access_expires: expiresAt,
        total_videos: totalVideos,
        notes: reason
      });

      await purchase.save();

      // Send notification for each book
      for (const book of books) {
        await notificationService.createNotification({
          user: userId,
          title: 'Free Access Granted!',
          message: `You have been granted access to "${book.title}" and all its correction videos.`,
          type: 'system',
          book: book._id,
          priority: 'high',
          action_url: `/dashboard/books/${book._id}`
        });
      }

      return await Purchase.findById(purchase._id)
        .populate('books', 'title author')
        .populate('user', 'name email');
    } catch (error) {
      console.error('Error granting access:', error);
      throw new Error(error.message || 'Failed to grant access');
    }
  }

  /**
   * Get purchase statistics for dashboard
   * @param {Object} dateRange - Date range for statistics
   * @returns {Promise<Object>} Purchase statistics
   */
  async getPurchaseStats(dateRange = {}) {
  const { startDate, endDate } = dateRange;
  // Helper to get all dates in range
      function getDateArray(start, end) {
        const arr = [];
        let dt = new Date(start);
        while (dt <= end) {
          arr.push(new Date(dt));
          dt.setDate(dt.getDate() + 1);
        }
        return arr;
      }

      // Build matchConditions before any queries
      const matchConditions = {};
      let prevStartDate, prevEndDate;
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        // If period is a week
        if ((end - start) / (1000 * 60 * 60 * 24) <= 8) {
          prevStartDate = new Date(start);
          prevStartDate.setDate(start.getDate() - 7);
          prevEndDate = new Date(end);
          prevEndDate.setDate(end.getDate() - 7);
        } else {
          // Assume month
          prevStartDate = new Date(start);
          prevStartDate.setMonth(start.getMonth() - 1);
          prevEndDate = new Date(end);
          prevEndDate.setMonth(end.getMonth() - 1);
        }
      }
      if (startDate || endDate) {
        matchConditions.purchase_date = {};
        if (startDate) matchConditions.purchase_date.$gte = new Date(startDate);
        if (endDate) matchConditions.purchase_date.$lte = new Date(endDate);
      }

      // Revenue series for current period
      let revenueSeries = [];
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const dailyRevenue = await Purchase.aggregate([
          { $match: matchConditions },
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$purchase_date' }
              },
              value: { $sum: '$purchase_price' }
            }
          },
          { $sort: { '_id': 1 } }
        ]);
        const dateArr = getDateArray(start, end);
        revenueSeries = dateArr.map(date => {
          const dateStr = date.toISOString().slice(0, 10);
          const found = dailyRevenue.find(d => d._id === dateStr);
          return { date: dateStr, value: found ? found.value : 0 };
        });
      }

      // Revenue series for previous period
      let previousRevenueSeries = [];
      if (prevStartDate && prevEndDate) {
        const prevDailyRevenue = await Purchase.aggregate([
          { $match: {
              purchase_date: {
                $gte: prevStartDate,
                $lte: prevEndDate
              }
            }
          },
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$purchase_date' }
              },
              value: { $sum: '$purchase_price' }
            }
          },
          { $sort: { '_id': 1 } }
        ]);
        const prevDateArr = getDateArray(prevStartDate, prevEndDate);
        previousRevenueSeries = prevDateArr.map(date => {
          const dateStr = date.toISOString().slice(0, 10);
          const found = prevDailyRevenue.find(d => d._id === dateStr);
          return { date: dateStr, value: found ? found.value : 0 };
        });
      }
    try {
      const { startDate, endDate } = dateRange;
      console.log(startDate, endDate);
      const matchConditions = {};
      let prevStartDate, prevEndDate;
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        // If period is a week
        if ((end - start) / (1000 * 60 * 60 * 24) <= 8) {
          prevStartDate = new Date(start);
          prevStartDate.setDate(start.getDate() - 7);
          prevEndDate = new Date(end);
          prevEndDate.setDate(end.getDate() - 7);
        } else {
          // Assume month
          prevStartDate = new Date(start);
          prevStartDate.setMonth(start.getMonth() - 1);
          prevEndDate = new Date(end);
          prevEndDate.setMonth(end.getMonth() - 1);
        }
      }
      if (startDate || endDate) {
        matchConditions.purchase_date = {};
        if (startDate) matchConditions.purchase_date.$gte = new Date(startDate);
        if (endDate) matchConditions.purchase_date.$lte = new Date(endDate);
      }

      const stats = await Purchase.aggregate([
        { $match: matchConditions },
        {
          $group: {
            _id: null,
            totalPurchases: { $sum: 1 },
            totalRevenue: { $sum: '$purchase_price' },
            completedPurchases: {
              $sum: { $cond: [{ $eq: ['$payment_status', 'Payée'] }, 1, 0] }
            },
            pendingPurchases: {
              $sum: { $cond: [{ $eq: ['$payment_status', 'En attente'] }, 1, 0] }
            },
            averageOrderValue: { $avg: '$purchase_price' }
          }
        }
      ]);

      // Previous period stats
      let prevStats = [{}];
      if (prevStartDate && prevEndDate) {
        prevStats = await Purchase.aggregate([
          { $match: {
              purchase_date: {
                $gte: prevStartDate,
                $lte: prevEndDate
              }
            }
          },
          {
            $group: {
              _id: null,
              totalPurchases: { $sum: 1 },
              totalRevenue: { $sum: '$purchase_price' },
              completedPurchases: {
                $sum: { $cond: [{ $eq: ['$payment_status', 'Payée'] }, 1, 0] }
              },
              pendingPurchases: {
                $sum: { $cond: [{ $eq: ['$payment_status', 'En attente'] }, 1, 0] }
              },
              averageOrderValue: { $avg: '$purchase_price' }
            }
          }
        ]);
      }

      // Helper for percent change
      function percentChange(current, prev) {
        if (prev === 0) return current === 0 ? 0 : 100;
        return ((current - prev) / Math.abs(prev)) * 100;
      }

      // Get overall revenue (not filtered by date)
      const overallStats = await Purchase.aggregate([
        {
          $group: {
            _id: null,
            overallRevenue: { $sum: '$purchase_price' }
          }
        }
      ]);

      // Get top selling books (support purchases with multiple books)
        const topBooks = await Purchase.aggregate([
          {
            $match: {
              ...matchConditions,
              payment_status: 'Payée'
            }
          },
          { $unwind: '$books' },
          {
            $lookup: {
              from: 'books',
              localField: 'books',
              foreignField: '_id',
              as: 'bookInfo'
            }
          },
          { $unwind: '$bookInfo' },
          {
            $group: {
              _id: '$books',
              title: { $first: '$bookInfo.title' },
              author: { $first: '$bookInfo.author' },
              sales: { $sum: 1 },
              revenue: { $sum: { $ifNull: ['$bookInfo.discountPrice', '$bookInfo.price'] } }
            }
          },
          { $sort: { sales: -1 } },
          { $limit: 3 },
          {
            $project: {
              title: 1,
              author: 1,
              sales: 1,
              revenue: 1
            }
          }
        ]);

      // Get last 4 purchases (no matter the date)
      const lastPurchases = await Purchase.find({})
        .sort({ purchase_date: -1 })
        .limit(4)
        .populate('user', 'name email')
        .populate('books', 'title author cover_image')
        .lean();

      return {
        overview: {
          totalPurchases: stats[0]?.totalPurchases || 0,
          totalPurchasesChange: percentChange(stats[0]?.totalPurchases || 0, prevStats[0]?.totalPurchases || 0),
          totalRevenue: stats[0]?.totalRevenue || 0,
          totalRevenueChange: percentChange(stats[0]?.totalRevenue || 0, prevStats[0]?.totalRevenue || 0),
          completedPurchases: stats[0]?.completedPurchases || 0,
          completedPurchasesChange: percentChange(stats[0]?.completedPurchases || 0, prevStats[0]?.completedPurchases || 0),
          pendingPurchases: stats[0]?.pendingPurchases || 0,
          pendingPurchasesChange: percentChange(stats[0]?.pendingPurchases || 0, prevStats[0]?.pendingPurchases || 0),
          averageOrderValue: stats[0]?.averageOrderValue || 0,
          averageOrderValueChange: percentChange(stats[0]?.averageOrderValue || 0, prevStats[0]?.averageOrderValue || 0),
          overallRevenue: overallStats[0]?.overallRevenue || 0
        },
        topBooks,
        lastPurchases,
        revenueSeries,
        previousRevenueSeries
      };
    } catch (error) {
      console.error('Error getting purchase stats:', error);
      throw new Error('Failed to get purchase statistics');
    }
  }
}

module.exports = new PurchaseService();
