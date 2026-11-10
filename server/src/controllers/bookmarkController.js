import { getDbStatus } from '../config/db.js';
import { getSupabaseAdmin } from '../config/supabase.js';
import { mockStore } from '../utils/mockStore.js';

export const getBookmarks = async (req, res, next) => {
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
      const supabaseAdmin = getSupabaseAdmin();
      const { data: bms, error } = await supabaseAdmin
        .from('bookmarks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const bookmarks = (bms || []).map((b) => ({
        id: b.id,
        userId: b.user_id,
        articleId: b.article_id,
        title: b.title,
        description: b.description,
        sourceName: b.source_name,
        sourceIcon: b.source_icon,
        url: b.url,
        imageUrl: b.image_url,
        category: b.category,
        publishedAt: b.published_at,
        createdAt: b.created_at
      }));

      return res.json({
        success: true,
        count: bookmarks.length,
        data: bookmarks
      });
    } else {
      const bookmarks = mockStore.getUserBookmarks(userId);
      return res.json({
        success: true,
        count: bookmarks.length,
        data: bookmarks
      });
    }
  } catch (error) {
    next(error);
  }
};

export const saveBookmark = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const {
      articleId,
      title,
      headline,
      description = '',
      sourceName = 'InfoBullets Wire',
      sourceIcon = null,
      url,
      articleUrl,
      imageUrl = null,
      category = 'general',
      publishedAt = new Date()
    } = req.body;

    const finalTitle = title || headline;
    const finalUrl = url || articleUrl;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!articleId || !finalTitle || !finalUrl) {
      return res.status(400).json({
        success: false,
        message: 'articleId, title and url are required to save a bookmark'
      });
    }

    const { isConnected } = getDbStatus();

    if (isConnected) {
      const supabaseAdmin = getSupabaseAdmin();
      const { data: saved, error } = await supabaseAdmin
        .from('bookmarks')
        .upsert(
          {
            user_id: userId,
            article_id: articleId,
            title: finalTitle,
            description,
            source_name: sourceName,
            source_icon: sourceIcon,
            url: finalUrl,
            image_url: imageUrl,
            category,
            published_at: publishedAt
          },
          { onConflict: 'user_id,article_id' }
        )
        .select()
        .single();

      if (error) throw error;

      return res.status(201).json({
        success: true,
        message: 'Article saved to bookmarks',
        data: {
          id: saved.id,
          userId: saved.user_id,
          articleId: saved.article_id,
          title: saved.title,
          description: saved.description,
          sourceName: saved.source_name,
          sourceIcon: saved.source_icon,
          url: saved.url,
          imageUrl: saved.image_url,
          category: saved.category,
          publishedAt: saved.published_at,
          createdAt: saved.created_at
        }
      });
    } else {
      const saved = mockStore.saveBookmark(userId, {
        articleId,
        title: finalTitle,
        description,
        sourceName,
        sourceIcon,
        url: finalUrl,
        imageUrl,
        category,
        publishedAt
      });

      return res.status(201).json({
        success: true,
        message: 'Article saved to bookmarks',
        data: saved
      });
    }
  } catch (error) {
    next(error);
  }
};

export const removeBookmark = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { articleId } = req.params;
    const { isConnected } = getDbStatus();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (isConnected) {
      const supabaseAdmin = getSupabaseAdmin();
      const { error } = await supabaseAdmin
        .from('bookmarks')
        .delete()
        .eq('user_id', userId)
        .eq('article_id', articleId);

      if (error) throw error;

      return res.json({
        success: true,
        message: 'Bookmark removed successfully',
        removedArticleId: articleId
      });
    } else {
      const removed = mockStore.removeBookmark(userId, articleId);
      return res.json({
        success: true,
        message: removed ? 'Bookmark removed successfully' : 'Bookmark not found',
        removedArticleId: articleId
      });
    }
  } catch (error) {
    next(error);
  }
};

export const checkBookmarkStatus = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { articleId } = req.params;
    const { isConnected } = getDbStatus();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (isConnected) {
      const supabaseAdmin = getSupabaseAdmin();
      const { data } = await supabaseAdmin
        .from('bookmarks')
        .select('id')
        .eq('user_id', userId)
        .eq('article_id', articleId)
        .maybeSingle();

      return res.json({
        success: true,
        isSaved: Boolean(data)
      });
    } else {
      const isSaved = mockStore.isArticleSaved(userId, articleId);
      return res.json({
        success: true,
        isSaved
      });
    }
  } catch (error) {
    next(error);
  }
};
