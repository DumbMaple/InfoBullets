import express from 'express';
import { getFeed, getPersonalizedFeed, getArticle, getCategoriesList } from '../controllers/newsController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/news/categories - Category taxonomy (Public)
router.get('/categories', getCategoriesList);

// GET /api/news/personalized - Curated personalized news feed (Optional Auth)
router.get('/personalized', optionalAuth, getPersonalizedFeed);

// GET /api/news - Paginated news feed with category & search (Public)
router.get('/', getFeed);

// GET /api/news/:id - Single article details (Public)
router.get('/:id', getArticle);

export default router;
