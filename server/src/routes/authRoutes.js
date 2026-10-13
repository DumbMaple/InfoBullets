import express from 'express';
import { register, login, getMe, updatePreferences } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Public auth endpoints (rate-limited)
router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);

// Protected user endpoints
router.get('/me', protect, getMe);
router.put('/preferences', protect, updatePreferences);

export default router;
