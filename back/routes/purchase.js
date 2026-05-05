const express = require('express');
const router = express.Router();
const purchaseController = require('../controllers/purchase');
const auth = require('../middlewares/auth');
const adminAuth = require('../middlewares/adminAuth');

// Protected routes (authentication required)
router.post('/', auth, purchaseController.createPurchase);
router.post('/initiate-payment', auth, purchaseController.initiatePayment);
router.post('/:purchaseId/complete', adminAuth, purchaseController.completePurchase);
router.get('/user-history', auth, purchaseController.getUserPurchasesHistory);
router.get('/history/:userId', adminAuth, purchaseController.getUserPurchases);
router.get('/check/:bookId', auth, purchaseController.checkPurchase);
router.get('/:purchaseId', auth, purchaseController.getPurchaseDetails);

// Admin routes (admin authentication required)
router.get('/', adminAuth, purchaseController.getAllPurchases);
router.post('/grant-access', adminAuth, purchaseController.grantAccess);
router.post('/revoke-access', adminAuth, purchaseController.revokeAccess);
router.post('/:purchaseId/refund', adminAuth, purchaseController.refundPurchase);
router.get('/stats/overview', adminAuth, purchaseController.getPurchaseStats);
router.put('/:id/payment-status', adminAuth, purchaseController.updatePaymentStatus);

// Webhook route (no authentication - validated by payment provider)
router.post('/webhook', purchaseController.handlePaymentWebhook);

module.exports = router;
