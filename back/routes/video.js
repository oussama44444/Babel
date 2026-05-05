const express = require('express');
const router = express.Router();
const videoController = require('../controllers/video');
const auth = require('../middlewares/auth');
const adminAuth = require('../middlewares/adminAuth');

// Public route for free videos
router.get('/free-videos', videoController.getFreeVideos);
// Public route for free videos' PDFs (returns list of pdfs for free videos with Drive file names)
router.get('/free-pdfs', videoController.getFreePdfs);

// Public route to get video details for free/preview videos (no auth required)
router.get('/public/:videoId', videoController.getVideoById);

// Protected routes (authentication required)
router.get('/progress', auth, videoController.getUserProgress);
router.get('/history', auth, videoController.getWatchHistory);
router.get('/getallvideos', adminAuth, videoController.getAllVideos);
router.get('/:videoId', auth, videoController.getVideoById);
router.get('/:videoId/access', auth, videoController.checkAccess);
router.post('/:videoId/progress', auth, videoController.updateProgress);
router.get('/:videoId/resume', auth, videoController.resumeVideo);

// Admin routes (admin authentication required)
router.post('/', adminAuth, videoController.createVideo);
router.put('/:videoId', adminAuth, videoController.updateVideo);
router.delete('/:videoId', adminAuth, videoController.deleteVideo);
router.get('/:videoId/analytics', adminAuth, videoController.getVideoAnalytics);


module.exports = router;
