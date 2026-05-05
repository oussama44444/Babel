const express = require('express');
const packController = require('../controllers/pack');
const auth = require('../middlewares/auth');
const adminAuth = require('../middlewares/adminAuth');
const upload = require('../middlewares/imgUpload');

const router = express.Router();

// Public routes
router.get('/user', packController.getPacksForUser);
router.get('/featured', packController.getFeaturedPacks);
router.get('/search', packController.searchPacks);
router.get('/:packId', packController.getPackById);

// Admin routes
router.post('/', adminAuth, upload.array('image', 10), packController.createPack);
router.get('/', packController.getAllPacks);
router.put('/:packId', adminAuth, upload.array('image', 10), packController.updatePack);
router.delete('/:packId', adminAuth, packController.deletePack);

module.exports = router;
