import express from 'express';
import {
  getBookmarks,
  saveBookmark,
  removeBookmark,
  checkBookmarkStatus
} from '../controllers/bookmarkController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All bookmark routes require authentication
router.use(protect);

router.get('/', getBookmarks);
router.post('/', saveBookmark);
router.delete('/:articleId', removeBookmark);
router.get('/status/:articleId', checkBookmarkStatus);

export default router;
