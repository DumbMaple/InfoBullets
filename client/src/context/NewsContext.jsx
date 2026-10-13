import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const NewsContext = createContext(null);

const DEFAULT_CATEGORIES = [
  { id: 'all', label: 'All Stories', icon: 'Sparkles' },
  { id: 'ai', label: 'Artificial Intelligence', icon: 'Cpu' },
  { id: 'technology', label: 'Technology', icon: 'Code' },
  { id: 'business', label: 'Business & Markets', icon: 'TrendingUp' },
  { id: 'science', label: 'Science & Space', icon: 'Atom' },
  { id: 'world', label: 'World News', icon: 'Globe' },
  { id: 'sports', label: 'Sports', icon: 'Trophy' }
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

  // Fetch saved bookmarks when authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setSavedArticles([]);
      setSavedMap({});
      return;
    }

    const fetchBookmarks = async () => {
      try {
        const res = await api.get('/bookmarks');
        if (res.success && Array.isArray(res.data)) {
          setSavedArticles(res.data);
          const map = {};
          res.data.forEach((item) => {
            map[item.articleId] = true;
          });
          setSavedMap(map);
        }
      } catch (err) {
        console.warn('Could not load bookmarks:', err.message);
      }
    };

    fetchBookmarks();
  }, [isAuthenticated]);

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
        // Revert on failure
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
        // Revert on failure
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
          setSearchQuery(''); // Clear search when user switches category
        },
        searchQuery,
        setSearchQuery,
        activeArticle,
        setActiveArticle,
        savedArticles,
        isArticleSaved: (id) => Boolean(savedMap[id]),
        toggleBookmark,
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
