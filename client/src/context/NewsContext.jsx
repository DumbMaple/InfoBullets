import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const NewsContext = createContext(null);

const DEFAULT_CATEGORIES = [
  { id: 'all', label: 'All Stories', group: 'general', icon: 'Sparkles' },
  { id: 'india', label: 'India', group: 'general', icon: 'Globe' },
  { id: 'world', label: 'World News', group: 'general', icon: 'Globe' },
  { id: 'technology', label: 'Technology', group: 'general', icon: 'Code' },
  { id: 'ai', label: 'Artificial Intelligence', group: 'general', icon: 'Cpu' },
  { id: 'business', label: 'Business & Markets', group: 'general', icon: 'TrendingUp' },
  { id: 'science', label: 'Science', group: 'general', icon: 'Atom' },
  { id: 'space', label: 'Space', group: 'general', icon: 'Compass' },
  { id: 'sports', label: 'Sports', group: 'general', icon: 'Trophy' },
  { id: 'anime_manga', label: 'Anime & Manga', group: 'entertainment', icon: 'Tv' },
  { id: 'movies', label: 'Movies', group: 'entertainment', icon: 'Film' },
  { id: 'gaming', label: 'Gaming', group: 'entertainment', icon: 'Gamepad2' },
  { id: 'chhattisgarh', label: 'Chhattisgarh', group: 'regional', icon: 'MapPin' },
  { id: 'raipur', label: 'Raipur', group: 'regional', icon: 'Building2' },
  { id: 'live_hindustan', label: 'Live Hindustan', group: 'regional', icon: 'Newspaper' }
];

export const NewsProvider = ({ children }) => {
  const { isAuthenticated, openAuthModal } = useAuth();
  
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState(null); // Drawer/modal article
  
  const [savedArticles, setSavedArticles] = useState([]);
  const [savedMap, setSavedMap] = useState({});
  const [refreshCount, setRefreshCount] = useState(0);

  // Votes state: { [articleId]: { upvotes: number, downvotes: number, userVote: number } }
  const [votesMap, setVotesMap] = useState({});

  // Followed Topics state
  const [followedTopics, setFollowedTopics] = useState([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/news/categories');
        if (res.success && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch {
        // Fallback to default categories
      }
    };
    fetchCategories();
  }, []);

  // Fetch saved bookmarks and followed topics when authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setSavedArticles([]);
      setSavedMap({});
      setFollowedTopics([]);
      setUnreadNotificationsCount(0);
      setVotesMap((prev) => {
        const next = {};
        Object.keys(prev).forEach((k) => {
          next[k] = { ...prev[k], userVote: 0 };
        });
        return next;
      });
      return;
    }

    const fetchUserData = async () => {
      try {
        const [bmRes, subsRes, notifsRes] = await Promise.allSettled([
          api.get('/bookmarks'),
          api.get('/topics/subscriptions'),
          api.get('/topics/notifications')
        ]);

        if (bmRes.status === 'fulfilled' && bmRes.value?.success && Array.isArray(bmRes.value.data)) {
          setSavedArticles(bmRes.value.data);
          const map = {};
          bmRes.value.data.forEach((item) => {
            map[item.articleId] = true;
          });
          setSavedMap(map);
        }

        if (subsRes.status === 'fulfilled' && subsRes.value?.subscriptions) {
          setFollowedTopics(subsRes.value.subscriptions);
        }

        if (notifsRes.status === 'fulfilled' && notifsRes.value?.unreadCount !== undefined) {
          setUnreadNotificationsCount(notifsRes.value.unreadCount);
        }
      } catch (err) {
        console.warn('Could not load user data:', err.message);
      }
    };

    fetchUserData();
  }, [isAuthenticated]);

  // Batch fetch votes for visible articles
  const fetchBatchVotes = useCallback(async (articleIds = []) => {
    if (!articleIds.length) return;
    try {
      const idsParam = articleIds.join(',');
      const res = await api.get('/votes/batch', { params: { ids: idsParam } });
      if (res.success && res.votes) {
        setVotesMap((prev) => ({ ...prev, ...res.votes }));
      }
    } catch (err) {
      console.warn('Could not batch load votes:', err.message);
    }
  }, []);

  // Cast, toggle, or clear vote with optimistic UI
  const voteArticle = async (articleId, targetDirection) => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return { requiresAuth: true };
    }

    const current = votesMap[articleId] || { upvotes: 0, downvotes: 0, userVote: 0 };
    const currentVote = current.userVote || 0;

    // Determine new direction: if clicking same vote again, remove it (0)
    let newDirection = targetDirection;
    if (currentVote === targetDirection) {
      newDirection = 0;
    }

    // Optimistic calculation
    let upDelta = 0;
    let downDelta = 0;

    if (currentVote === 1) upDelta -= 1;
    if (currentVote === -1) downDelta -= 1;

    if (newDirection === 1) upDelta += 1;
    if (newDirection === -1) downDelta += 1;

    const optimisticVote = {
      upvotes: Math.max(0, current.upvotes + upDelta),
      downvotes: Math.max(0, current.downvotes + downDelta),
      userVote: newDirection
    };

    setVotesMap((prev) => ({ ...prev, [articleId]: optimisticVote }));

    try {
      const res = await api.post(`/votes/${articleId}`, { direction: newDirection });
      if (res.success) {
        setVotesMap((prev) => ({
          ...prev,
          [articleId]: {
            upvotes: res.upvotes,
            downvotes: res.downvotes,
            userVote: res.userVote
          }
        }));
        return { success: true, ...res };
      }
    } catch (err) {
      // Revert on failure
      setVotesMap((prev) => ({ ...prev, [articleId]: current }));
      console.error('Vote failed:', err.message);
    }

    return { success: false };
  };

  // Follow / Unfollow Topic
  const followTopic = async ({ topicId, topicLabel, category }) => {
    if (!isAuthenticated || !topicId) {
      openAuthModal('login');
      return false;
    }

    const clean = topicId.toLowerCase().trim();

    try {
      const res = await api.post('/topics/subscribe', {
        topicId: clean,
        topicLabel: (topicLabel || topicId).trim(),
        category
      });
      if (res.success && res.subscription) {
        setFollowedTopics((prev) => [
          res.subscription,
          ...prev.filter((t) => (t.topicId || t.topic_id)?.toLowerCase() !== clean)
        ]);
        return true;
      }
    } catch (err) {
      console.error('Follow topic failed:', err.message);
    }
    return false;
  };

  const unfollowTopic = async (topicId) => {
    if (!isAuthenticated || !topicId) return false;
    const clean = topicId.toLowerCase().trim();

    try {
      await api.delete(`/topics/unsubscribe/${clean}`);
      setFollowedTopics((prev) => prev.filter((t) => (t.topicId || t.topic_id) !== clean));
      return true;
    } catch (err) {
      console.error('Unfollow topic failed:', err.message);
    }
    return false;
  };

  const isTopicFollowed = (topicId) => {
    if (!topicId) return false;
    const clean = topicId.toLowerCase().trim();
    return followedTopics.some((t) => (t.topicId || t.topic_id) === clean);
  };

  // Toggle bookmark with optimistic UI update
  const toggleBookmark = async (article) => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return false;
    }

    const articleId = article.id || article.articleId;
    const isCurrentlySaved = Boolean(savedMap[articleId]);

    // Optimistic state update
    if (isCurrentlySaved) {
      setSavedMap((prev) => {
        const next = { ...prev };
        delete next[articleId];
        return next;
      });
      setSavedArticles((prev) => prev.filter((a) => a.articleId !== articleId && a.id !== articleId));

      try {
        await api.delete(`/bookmarks/${articleId}`);
      } catch (err) {
        setSavedMap((prev) => ({ ...prev, [articleId]: true }));
        console.error('Failed to remove bookmark:', err.message);
      }
    } else {
      const bookmarkPayload = {
        articleId,
        title: article.title,
        description: article.description || article.contentSnippet || '',
        sourceName: article.source?.name || article.sourceName || 'InfoBullets Wire',
        sourceIcon: article.source?.iconUrl || article.sourceIcon || null,
        url: article.url,
        imageUrl: article.imageUrl || null,
        category: article.category || activeCategory,
        publishedAt: article.publishedAt
      };

      setSavedMap((prev) => ({ ...prev, [articleId]: true }));
      setSavedArticles((prev) => [bookmarkPayload, ...prev]);

      try {
        await api.post('/bookmarks', bookmarkPayload);
      } catch (err) {
        setSavedMap((prev) => {
          const next = { ...prev };
          delete next[articleId];
          return next;
        });
        setSavedArticles((prev) => prev.filter((a) => a.articleId !== articleId));
        console.error('Failed to save bookmark:', err.message);
      }
    }

    return !isCurrentlySaved;
  };

  const triggerRefresh = () => {
    setRefreshCount((c) => c + 1);
  };

  return (
    <NewsContext.Provider
      value={{
        categories,
        activeCategory,
        setActiveCategory: (cat) => {
          setActiveCategory(cat);
          setSearchQuery('');
        },
        searchQuery,
        setSearchQuery,
        activeArticle,
        setActiveArticle,
        savedArticles,
        isArticleSaved: (id) => Boolean(savedMap[id]),
        toggleBookmark,
        votesMap,
        fetchBatchVotes,
        voteArticle,
        followedTopics,
        followTopic,
        unfollowTopic,
        isTopicFollowed,
        unreadNotificationsCount,
        refreshCount,
        triggerRefresh
      }}
    >
      {children}
    </NewsContext.Provider>
  );
};

export const useNews = () => {
  const context = useContext(NewsContext);
  if (!context) {
    throw new Error('useNews must be used within a NewsProvider');
  }
  return context;
};
