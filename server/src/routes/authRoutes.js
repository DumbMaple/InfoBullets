import express from 'express';
import {
  register,
  login,
  forgotPassword,
  resetPassword,
  changePassword,
  updateProfile,
  updateTheme,
  deleteAccount,
  getMe,
  updatePreferences,
  getOAuthStatus
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Public auth endpoints (rate-limited)
router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/forgot-password', authRateLimiter, forgotPassword);
router.post('/reset-password', authRateLimiter, resetPassword);
router.get('/oauth-status', getOAuthStatus);

// Protected user account endpoints
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.post('/change-password', protect, changePassword);
router.put('/theme', protect, updateTheme);
router.put('/preferences', protect, updatePreferences);
router.delete('/account', protect, deleteAccount);

export default router;
