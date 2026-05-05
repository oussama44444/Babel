// ...existing code...

// Revoke access to books for a user (Admin only)

const purchaseService = require('../services/purchase');


class PurchaseController {
  /**
   * Create a new purchase
   */
  async createPurchase(req, res) {
    try {
      const userId = req.user._id;
      const { bookIds, packId, paymentMethod, address } = req.body;

      if ((!Array.isArray(bookIds) || bookIds.length === 0) && !packId) {
        return res.status(400).json({
          success: false,
          message: 'Either Book IDs (array) or Pack ID is required'
        });
      }

      // Get device info from request
      const deviceInfo = {
        ip_address: req.ip || req.connection.remoteAddress,
        user_agent: req.headers['user-agent'],
        device_type: req.headers['device-type'] || 'unknown'
      };

      const purchaseData = {
        userId,
        bookIds,
        packId,
        paymentMethod,
        deviceInfo,
        address
      };

      const purchase = await purchaseService.createPurchase(purchaseData);

      res.status(201).json({
        success: true,
        message: 'Purchase created successfully',
        data: purchase
      });
    } catch (error) {
      console.error('Error in createPurchase:', error);
      res.status(error.message.includes('already purchased') ? 409 : 
                 error.message.includes('not found') ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  async updatePaymentStatus(req, res) {
    try {
      const { id } = req.params;
      const { payment_status } = req.body;
      if (!payment_status) {
        return res.status(400).json({ success: false, message: 'Le statut du paiement est requis.' });
      }
      const allowedStatuses = ["En attente", "Payée", "Échouée", "Remboursée"];
      if (!allowedStatuses.includes(payment_status)) {
        return res.status(400).json({ success: false, message: 'Statut de paiement invalide.' });
      }
      const updated = await purchaseService.updatePaymentStatus(id, payment_status);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Achat non trouvé.' });
      }
      res.json({ success: true, message: 'Statut du paiement mis à jour.', purchase: updated });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour du statut du paiement.' });
    }
  }

  /**
   * Complete a purchase after payment
   */
  async completePurchase(req, res) {
    try {
      const { purchaseId } = req.params;
      const { transactionId } = req.body;

      if (!transactionId) {
        return res.status(400).json({
          success: false,
          message: 'Transaction ID is required'
        });
      }

      const purchase = await purchaseService.completePurchase(purchaseId, transactionId);

      res.status(200).json({
        success: true,
        message: 'Purchase completed successfully',
        data: purchase
      });
    } catch (error) {
      console.error('Error in completePurchase:', error);
      res.status(error.message.includes('not found') ? 404 : 
                 error.message.includes('already completed') ? 409 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get user's purchase history
   */
    async getUserPurchasesHistory(req, res) {
    try {
      const userId = req.user._id;
      const options = {
        page: req.query.page,
        limit: req.query.limit,
        status: req.query.status
      };

      const result = await purchaseService.getUserPurchasesHistory(userId, options);

      res.status(200).json({
        success: true,
        data: result.purchases,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in getUserPurchases:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  async getUserPurchases(req, res) {
    try {
      const userId = req.params.userId;
      const options = {
        page: req.query.page,
        limit: req.query.limit,
        status: req.query.status
      };

      const result = await purchaseService.getUserPurchases(userId, options);

      res.status(200).json({
        success: true,
        data: result.purchases,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in getUserPurchases:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get all purchases (Admin only)
   */
  async getAllPurchases(req, res) {
    try {
      const filters = {
        shortId: req.query.shortId,
        status: req.query.status,
        bookId: req.query.bookId,
        userId: req.query.userId,
        name: req.query.name,
        dateFrom: req.query.dateFrom,
        dateTo: req.query.dateTo,
        page: req.query.page,
        limit: req.query.limit,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder
      };
  //console.log(filters.shortId)

      const result = await purchaseService.getAllPurchases(filters);

      res.status(200).json({
        success: true,
        data: result.purchases,
        pagination: result.pagination,
        stats: result.stats
      });
    } catch (error) {
      console.error('Error in getAllPurchases:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Check purchase status for a book
   */
  async checkPurchase(req, res) {
    try {
      const userId = req.user.id;
      const { bookIds } = req.query;
      // bookIds should be a comma-separated string of ids
      const booksArray = bookIds ? bookIds.split(',') : [];
      const purchase = await purchaseService.checkPurchase(userId, booksArray);
      res.status(200).json({
        success: true,
        data: {
          hasPurchased: !!purchase,
          purchase: purchase || null
        }
      });
    } catch (error) {
      console.error('Error in checkPurchase:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Refund a purchase (Admin only)
   */
  async refundPurchase(req, res) {
    try {
      const { purchaseId } = req.params;
      const { reason } = req.body;

      if (!reason) {
        return res.status(400).json({
          success: false,
          message: 'Refund reason is required'
        });
      }

      const purchase = await purchaseService.refundPurchase(purchaseId, reason);

      res.status(200).json({
        success: true,
        message: 'Purchase refunded successfully',
        data: purchase
      });
    } catch (error) {
      console.error('Error in refundPurchase:', error);
      res.status(error.message.includes('not found') ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Grant free access to a book (Admin only)
   */
  async grantAccess(req, res) {
    try {
      const { userId, bookIds } = req.body;
      const { expiresAt, reason } = req.body;
      if (!userId || !Array.isArray(bookIds) || bookIds.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'User ID and Book IDs (array) are required'
        });
      }
      const options = {
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
        reason: reason || 'Admin granted access'
      };
      const purchase = await purchaseService.grantAccess(userId, bookIds, options);
      res.status(201).json({
        success: true,
        message: 'Access granted successfully',
        data: purchase
      });
    } catch (error) {
      console.error('Error in grantAccess:', error);
      res.status(error.message.includes('already has access') ? 409 : 
                 error.message.includes('not found') ? 404 : 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  async revokeAccess(req, res) {
  try {
    const { userId, bookIds, reason } = req.body;
    if (!userId || !bookIds || bookIds.length === 0) {
      return res.status(400).json({ success: false, message: 'User and book(s) required.' });
    }
    const options = { reason };
    const result = await require('../services/purchase').revokeAccess(userId, bookIds, options);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('Error in revokeAccess:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to revoke access.' });
  }
};
  /**
   * Get purchase statistics (Admin only)
   */
  async getPurchaseStats(req, res) {
    try {
      const dateRange = {
        startDate: req.query.startDate,
        endDate: req.query.endDate
      };

      const stats = await purchaseService.getPurchaseStats(dateRange);

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error in getPurchaseStats:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get detailed purchase information
   */
  async getPurchaseDetails(req, res) {
    try {
      const { purchaseId } = req.params;
      const userId = req.user.id;

      const Purchase = require('../models/purchase');

      let query = { _id: purchaseId };
      
      // If not admin, only allow access to own purchases
      if (req.user.role !== 'admin') {
        query.user = userId;
      }

      const purchase = await Purchase.findOne(query)
        .populate('user', 'name email')
        .populate('book', 'title author cover_image total_videos')
        .lean();

      if (!purchase) {
        return res.status(404).json({
          success: false,
          message: 'Purchase not found'
        });
      }

      // Get video progress for this purchase
      const VideoProgress = require('../models/videoProgress');
      const videoProgress = await VideoProgress.find({
        user: purchase.user._id,
        book: purchase.book._id
      }).populate('video', 'title order chapter');

      res.status(200).json({
        success: true,
        data: {
          ...purchase,
          videoProgress
        }
      });
    } catch (error) {
      console.error('Error in getPurchaseDetails:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Initiate payment process
   */
  async initiatePayment(req, res) {
    try {
      const userId = req.user.id;
      const { bookId, paymentMethod, paymentProvider } = req.body;

      // This would integrate with payment providers like Stripe, PayPal, etc.
      // For now, we'll create a mock payment session

      const Book = require('../models/book');
      const book = await Book.findById(bookId);

      if (!book) {
        return res.status(404).json({
          success: false,
          message: 'Book not found'
        });
      }

      const amount = book.discountPrice || book.price;

      // Create purchase record
      const deviceInfo = {
        ip_address: req.ip || req.connection.remoteAddress,
        user_agent: req.headers['user-agent'],
        device_type: req.headers['device-type'] || 'unknown'
      };

      const purchase = await purchaseService.createPurchase({
        userId,
        bookId,
        paymentMethod,
        deviceInfo
      });

      // Mock payment session (replace with actual payment provider integration)
      const paymentSession = {
        sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        purchaseId: purchase._id,
        amount: amount,
        currency: 'USD', // or your preferred currency
        paymentUrl: `${process.env.FRONTEND_URL}/payment/checkout?session=${purchase._id}`,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000) // 30 minutes
      };

      res.status(200).json({
        success: true,
        message: 'Payment session created',
        data: paymentSession
      });
    } catch (error) {
      console.error('Error in initiatePayment:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Handle payment webhook (for payment providers)
   */
  async handlePaymentWebhook(req, res) {
    try {
      // This would handle webhooks from payment providers
      // Implementation depends on the payment provider used
      
      const { event, data } = req.body;

      switch (event) {
        case 'payment.succeeded':
          await purchaseService.completePurchase(data.purchaseId, data.transactionId);
          break;
        case 'payment.failed':
          // Handle failed payment
          break;
        default:
          console.log('Unhandled webhook event:', event);
      }

      res.status(200).json({ received: true });
    } catch (error) {
      console.error('Error in handlePaymentWebhook:', error);
      res.status(500).json({
        success: false,
        message: 'Webhook processing failed'
      });
    }
  }
}

module.exports = new PurchaseController();
