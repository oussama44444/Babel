const express = require('express');
const router = express.Router();
const moduleController = require('../controllers/module');
const auth = require('../middlewares/auth');
const adminAuth = require('../middlewares/adminAuth');

// Public routes (no authentication required)
router.get('/', moduleController.getAllModules);
router.get('/book/:bookId', moduleController.getModulesByBook);

// Protected routes (authentication required)
router.get('/:id', auth, moduleController.getModuleById);
router.get('/:id/videos', moduleController.getVideosByModule); // Optional auth
router.get('/:id/progress', auth, moduleController.getModuleProgress);

// Admin routes (admin authentication required)
router.post('/', adminAuth, moduleController.createModule);
router.put('/:id', adminAuth, moduleController.updateModule);
router.delete('/:id', adminAuth, moduleController.deleteModule);
router.patch('/book/:bookId/reorder', adminAuth, moduleController.reorderModules);

module.exports = router;
