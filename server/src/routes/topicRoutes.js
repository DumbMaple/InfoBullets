import express from 'express';
import {
  getSubscriptions,
  subscribeTopic,
  unsubscribeTopic,
  getNotifications,
  markNotificationRead
} from '../controllers/topicController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All topic and notification routes require authentication
router.get('/subscriptions', protect, getSubscriptions);
router.post('/subscribe', protect, subscribeTopic);
router.delete('/unsubscribe/:topicId', protect, unsubscribeTopic);

router.get('/notifications', protect, getNotifications);
router.post('/notifications/read', protect, markNotificationRead);

export default router;
