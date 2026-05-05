const express = require('express');
const router = express.Router();
const bookController = require('../controllers/book');
const auth = require('../middlewares/auth');
const adminAuth = require('../middlewares/adminAuth');
const upload = require("../middlewares/imgUpload");
// Public routes (no authentication required)

// New routes for new-books, best-books, and free-books
router.get('/new-books', bookController.getNewBooks);
router.get('/best-books', bookController.getBestBooks);
router.get('/free-books', bookController.getFreeBooks);

router.get('/featured', bookController.getFeaturedBooks);
router.get('/search', bookController.searchBooks);
router.get('/subject/:subjectId', bookController.getBooksBySubject);
router.get('/subject/:subjectId/no-access', auth, bookController.getBooksUserNoAccess);
router.get('/', bookController.getAllBooks);
router.get('/admin', adminAuth, bookController.getAllBooksAdmin);

// Protected routes (authentication required)
router.get('/:bookId', auth, bookController.getBookById);
router.get('/:bookId/videos', auth, bookController.getBookVideos);
router.get('/:bookId/structure', bookController.getBookStructure); // Optional auth
router.get('/:bookId/progress', auth, bookController.getBookProgress);

// Admin routes (admin authentication required)
router.post('/', adminAuth, upload.array("image", 10), bookController.createBook);
router.put('/:bookId', adminAuth,   upload.single("image"), bookController.updateBook);
router.delete('/:bookId', adminAuth, bookController.deleteBook);
router.post('/:bookId/videos', adminAuth, bookController.addVideoToBook);
router.patch('/:bookId/featured', adminAuth, bookController.toggleFeatured);
router.patch('/:bookId/activated', adminAuth, bookController.toggleActivated);
router.get('/:bookId/stats', adminAuth, bookController.getBookStats);

module.exports = router;
