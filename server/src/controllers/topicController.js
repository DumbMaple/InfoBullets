import { getSupabaseAdmin } from '../config/supabase.js';
import { getDbStatus } from '../config/db.js';
import { mockStore } from '../utils/mockStore.js';

/**
 * List all topics subscribed to by current user
 * GET /api/topics/subscriptions
 */
export const getSubscriptions = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { isConnected } = getDbStatus();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (isConnected) {
      const supabase = getSupabaseAdmin();
      const { data: subs, error } = await supabase
        .from('topic_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const subscriptions = (subs || []).map((s) => ({
        id: s.id,
        topicId: s.topic_id || s.topic,
        topic_id: s.topic_id || s.topic,
        topicLabel: s.topic_label || (s.topic_id || s.topic).toUpperCase(),
        topic_label: s.topic_label || (s.topic_id || s.topic).toUpperCase(),
        category: s.category || 'general',
        createdAt: s.created_at,
        created_at: s.created_at
      }));

      return res.json({
        success: true,
        count: subscriptions.length,
        subscriptions,
        isDatabaseConnected: true
      });
    } else {
      const subscriptions = mockStore.getUserSubscriptions(userId);
      return res.json({
        success: true,
        subscriptions,
        isDatabaseConnected: false,
        mode: 'in-memory'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Subscribe to an article topic
 * POST /api/topics/subscribe
 * Body: { topicId, topicLabel, category }
 */
export const subscribeTopic = async (req, res, next) => {
  try {
    const { topicId, topicLabel, category } = req.body;
    const userId = req.user?.id || req.user?._id;
    const { isConnected } = getDbStatus();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!topicId || typeof topicId !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Topic ID is required'
      });
    }

    const cleanTopicId = topicId.toLowerCase().trim();
    const cleanLabel = (topicLabel || topicId).trim();
    const cleanCategory = (category || 'general').toLowerCase().trim();

    if (isConnected) {
      const supabase = getSupabaseAdmin();

      // Check for existing subscription to prevent duplicates
      const { data: existing, error: findError } = await supabase
        .from('topic_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('topic_id', cleanTopicId)
        .maybeSingle();

      if (existing) {
        return res.json({
          success: true,
          message: `Already following "${cleanLabel}"`,
          subscription: {
            id: existing.id,
            topicId: existing.topic_id,
            topic_id: existing.topic_id,
            topicLabel: existing.topic_label,
            topic_label: existing.topic_label,
            category: existing.category,
            createdAt: existing.created_at,
            created_at: existing.created_at
          },
          isNew: false
        });
      }

      // Create new subscription
      const { data: created, error: insertError } = await supabase
        .from('topic_subscriptions')
        .insert({
          user_id: userId,
          topic_id: cleanTopicId,
          topic_label: cleanLabel,
          category: cleanCategory
        })
        .select()
        .single();

      if (insertError) throw insertError;

      return res.status(201).json({
        success: true,
        message: `Now following "${cleanLabel}". In-app updates will appear as new dispatches arrive.`,
        subscription: {
          id: created.id,
          topicId: created.topic_id,
          topic_id: created.topic_id,
          topicLabel: created.topic_label,
          topic_label: created.topic_label,
          category: created.category,
          createdAt: created.created_at,
          created_at: created.created_at
        },
        isNew: true
      });
    } else {
      const { isNew, subscription } = mockStore.subscribeTopic(userId, {
        topicId: cleanTopicId,
        topicLabel: cleanLabel,
        category: cleanCategory
      });

      return res.status(isNew ? 201 : 200).json({
        success: true,
        message: isNew
          ? `Now following "${cleanLabel}". In-app updates will appear as new dispatches arrive.`
          : `Already following "${cleanLabel}"`,
        subscription,
        isNew,
        mode: 'in-memory'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Unsubscribe from a topic
 * DELETE /api/topics/unsubscribe/:topicId
 */
export const unsubscribeTopic = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const userId = req.user?.id || req.user?._id;
    const { isConnected } = getDbStatus();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!topicId || typeof topicId !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Topic ID is required'
      });
    }

    const cleanTopicId = topicId.toLowerCase().trim();

    if (isConnected) {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from('topic_subscriptions')
        .delete()
        .eq('user_id', userId)
        .eq('topic_id', cleanTopicId)
        .select();

      if (error) throw error;

      return res.json({
        success: true,
        message: data && data.length > 0 ? `Unfollowed topic "${cleanTopicId}"` : 'Topic subscription not found',
        unsubscribedTopicId: cleanTopicId
      });
    } else {
      const deleted = mockStore.unsubscribeTopic(userId, cleanTopicId);
      return res.json({
        success: true,
        message: deleted ? `Unfollowed topic "${cleanTopicId}"` : 'Topic subscription not found',
        unsubscribedTopicId: cleanTopicId,
        mode: 'in-memory'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Get in-app notifications for followed topics
 * GET /api/topics/notifications
 */
export const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { isConnected } = getDbStatus();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (isConnected) {
      const supabase = getSupabaseAdmin();

      const [notifsRes, unreadRes] = await Promise.all([
        supabase
          .from('notifications')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('notifications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('read', false)
      ]);

      return res.json({
        success: true,
        unreadCount: unreadRes.count || 0,
        notifications: notifsRes.data || [],
        isDatabaseConnected: true
      });
    } else {
      const notifications = mockStore.getUserNotifications(userId);
      const unreadCount = mockStore.getUnreadNotificationCount(userId);

      return res.json({
        success: true,
        unreadCount,
        notifications,
        isDatabaseConnected: false,
        mode: 'in-memory'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Mark in-app notification(s) as read
 * POST /api/topics/notifications/read
 * Body: { notificationId?: string, all?: boolean }
 */
export const markNotificationRead = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { notificationId, all } = req.body;
    const { isConnected } = getDbStatus();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (isConnected) {
      const supabase = getSupabaseAdmin();

      if (all) {
        await supabase
          .from('notifications')
          .update({ read: true })
          .eq('user_id', userId);
      } else if (notificationId) {
        await supabase
          .from('notifications')
          .update({ read: true })
          .eq('user_id', userId)
          .eq('id', notificationId);
      }

      return res.json({
        success: true,
        message: all ? 'All notifications marked as read' : 'Notification marked as read'
      });
    } else {
      if (all) {
        mockStore.markAllNotificationsRead(userId);
      } else if (notificationId) {
        mockStore.markNotificationRead(userId, notificationId);
      }

      return res.json({
        success: true,
        message: all ? 'All notifications marked as read' : 'Notification marked as read',
        mode: 'in-memory'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Dispatch in-app notifications for a newly ingested news article to subscribed users
 */
export const dispatchNotificationForTopic = async (article, topicId, topicLabel) => {
  try {
    if (!article || !topicId) return;
    const cleanTopicId = topicId.toLowerCase().trim();
    const { isConnected } = getDbStatus();

    if (isConnected) {
      const supabase = getSupabaseAdmin();
      const { data: subs, error } = await supabase
        .from('topic_subscriptions')
        .select('user_id')
        .eq('topic_id', cleanTopicId);

      if (error || !subs || subs.length === 0) return;

      const notifications = subs.map((s) => ({
        user_id: s.user_id,
        title: `New dispatch on #${(topicLabel || topicId).toUpperCase()}`,
        message: article.title,
        article_id: article.id,
        topic_id: cleanTopicId,
        url: article.url,
        read: false
      }));

      await supabase.from('notifications').insert(notifications);
    } else {
      mockStore.dispatchTopicNotification(article, cleanTopicId, topicLabel);
    }
  } catch {
    // Fail silently in background
  }
};
