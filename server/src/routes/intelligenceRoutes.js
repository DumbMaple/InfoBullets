import express from 'express';
import { handleIntelligenceChat, getIntelligenceStatus } from '../controllers/intelligenceController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/intelligence/status - Status check (Public)
router.get('/status', getIntelligenceStatus);

// POST /api/intelligence/chat - Research query endpoint (Optional Auth with user isolation)
router.post('/chat', optionalAuth, handleIntelligenceChat);

export default router;

