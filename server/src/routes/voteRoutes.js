import express from 'express';
import { castVote, getArticleVotes, getVotesBatch } from '../controllers/voteController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/batch', optionalAuth, getVotesBatch);
router.get('/:articleId', optionalAuth, getArticleVotes);
router.post('/:articleId', protect, castVote);

export default router;
