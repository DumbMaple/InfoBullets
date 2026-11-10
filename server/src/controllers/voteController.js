import { getSupabaseAdmin } from '../config/supabase.js';
import { getDbStatus } from '../config/db.js';
import { mockStore } from '../utils/mockStore.js';

/**
 * Cast, toggle, or clear a vote on an article
 * POST /api/votes/:articleId
 * Body: { direction: 1 | -1 | 0 } (1 = upvote, -1 = downvote, 0 = clear)
 */
export const castVote = async (req, res, next) => {
  try {
    const { articleId } = req.params;
    const { direction } = req.body;
    const userId = req.user?.id || req.user?._id;
    const { isConnected } = getDbStatus();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required to vote'
      });
    }

    if (!articleId || typeof articleId !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Invalid article ID provided'
      });
    }

    const dirNum = Number(direction);
    if (![1, -1, 0].includes(dirNum)) {
      return res.status(400).json({
        success: false,
        message: 'Direction must be 1 (upvote), -1 (downvote), or 0 (remove vote)'
      });
    }

    if (isConnected) {
      const supabase = getSupabaseAdmin();

      if (dirNum === 0) {
        // Clear active vote
        const { error: deleteError } = await supabase
          .from('article_votes')
          .delete()
          .eq('user_id', userId)
          .eq('article_id', articleId);

        if (deleteError) throw deleteError;
      } else {
        // Upsert vote: one active vote per user per article
        const { error: upsertError } = await supabase
          .from('article_votes')
          .upsert(
            {
              user_id: userId,
              article_id: articleId,
              direction: dirNum,
              updated_at: new Date().toISOString()
            },
            { onConflict: 'user_id,article_id' }
          );

        if (upsertError) throw upsertError;
      }

      // Compute actual aggregated counts on database
      const [upRes, downRes] = await Promise.all([
        supabase
          .from('article_votes')
          .select('*', { count: 'exact', head: true })
          .eq('article_id', articleId)
          .eq('direction', 1),
        supabase
          .from('article_votes')
          .select('*', { count: 'exact', head: true })
          .eq('article_id', articleId)
          .eq('direction', -1)
      ]);

      return res.json({
        success: true,
        articleId,
        upvotes: upRes.count || 0,
        downvotes: downRes.count || 0,
        userVote: dirNum,
        isDatabaseConnected: true
      });
    } else {
      // In-memory fallback
      mockStore.castVote(userId, articleId, dirNum);
      const { upvotes, downvotes, userVote } = mockStore.getArticleVotes(articleId, userId);

      return res.json({
        success: true,
        articleId,
        upvotes,
        downvotes,
        userVote,
        isDatabaseConnected: false,
        mode: 'in-memory'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Get vote counts and current user's vote for an article
 * GET /api/votes/:articleId
 */
export const getArticleVotes = async (req, res, next) => {
  try {
    const { articleId } = req.params;
    const currentUserId = req.user ? (req.user.id || req.user._id) : null;
    const { isConnected } = getDbStatus();

    if (!articleId || typeof articleId !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Invalid article ID provided'
      });
    }

    if (isConnected) {
      const supabase = getSupabaseAdmin();

      const [upRes, downRes, userVoteRes] = await Promise.all([
        supabase
          .from('article_votes')
          .select('*', { count: 'exact', head: true })
          .eq('article_id', articleId)
          .eq('direction', 1),
        supabase
          .from('article_votes')
          .select('*', { count: 'exact', head: true })
          .eq('article_id', articleId)
          .eq('direction', -1),
        currentUserId
          ? supabase
              .from('article_votes')
              .select('direction')
              .eq('user_id', currentUserId)
              .eq('article_id', articleId)
              .maybeSingle()
          : Promise.resolve({ data: null })
      ]);

      const userVote = userVoteRes.data?.direction || 0;

      return res.json({
        success: true,
        articleId,
        upvotes: upRes.count || 0,
        downvotes: downRes.count || 0,
        userVote,
        isDatabaseConnected: true
      });
    } else {
      const { upvotes, downvotes, userVote } = mockStore.getArticleVotes(articleId, currentUserId);

      return res.json({
        success: true,
        articleId,
        upvotes,
        downvotes,
        userVote,
        isDatabaseConnected: false,
        mode: 'in-memory'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Batch get votes for multiple articles (used on news grid feeds)
 * GET /api/votes/batch?ids=id1,id2,id3
 */
export const getVotesBatch = async (req, res, next) => {
  try {
    const { ids } = req.query;
    if (!ids) {
      return res.json({ success: true, votes: {} });
    }

    const articleIds = ids.split(',').map((id) => id.trim()).filter(Boolean);
    const currentUserId = req.user ? (req.user.id || req.user._id) : null;
    const { isConnected } = getDbStatus();

    if (articleIds.length === 0) {
      return res.json({ success: true, votes: {} });
    }

    if (isConnected) {
      const supabase = getSupabaseAdmin();
      const { data: votesData, error } = await supabase
        .from('article_votes')
        .select('article_id, direction, user_id')
        .in('article_id', articleIds);

      if (error) throw error;

      const resultMap = {};
      articleIds.forEach((id) => {
        resultMap[id] = { upvotes: 0, downvotes: 0, userVote: 0 };
      });

      if (votesData) {
        votesData.forEach((entry) => {
          const aid = entry.article_id;
          if (resultMap[aid]) {
            if (entry.direction === 1) resultMap[aid].upvotes += 1;
            if (entry.direction === -1) resultMap[aid].downvotes += 1;
            if (currentUserId && entry.user_id === currentUserId) {
              resultMap[aid].userVote = entry.direction;
            }
          }
        });
      }

      return res.json({
        success: true,
        votes: resultMap,
        isDatabaseConnected: true
      });
    } else {
      const votes = mockStore.getVotesBatch(articleIds, currentUserId);
      return res.json({
        success: true,
        votes,
        isDatabaseConnected: false,
        mode: 'in-memory'
      });
    }
  } catch (error) {
    next(error);
  }
};
