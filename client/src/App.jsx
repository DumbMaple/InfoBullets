import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NewsProvider, useNews } from './context/NewsContext';
import { Navbar } from './components/layout/Navbar';
import { ProfileDrawer } from './components/layout/ProfileDrawer';
import { CategoryNav } from './components/layout/CategoryNav';
import { FeaturedStory } from './components/news/FeaturedStory';
import { HeadlineSlider } from './components/news/HeadlineSlider';
import { NewsCard } from './components/news/NewsCard';
import { SavedArticlesView } from './components/news/SavedArticlesView';
import { SkeletonLoader } from './components/common/SkeletonLoader';
import { EmptyState } from './components/common/EmptyState';
import { ErrorBanner } from './components/common/ErrorBanner';
import { AuthModal } from './components/auth/AuthModal';
import { SettingsModal } from './components/auth/SettingsModal';
import { TopicDiscoveryModal } from './components/topics/TopicDiscoveryModal';
import { ArticlePage } from './pages/ArticlePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { SettingsPage } from './pages/SettingsPage';
import api from './services/api';
import { 
  ChevronLeft, 
  ChevronRight, 
  Sparkles
} from 'lucide-react';

const MainPortal = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    activeCategory, 
    setActiveCategory,
    searchQuery, 
    setSearchQuery, 
    refreshCount, 
    triggerRefresh,
    fetchBatchVotes
  } = useNews();

  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalArticles: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchIntent, setSearchIntent] = useState(null);
  
  const [currentView, setCurrentView] = useState('feed'); // 'feed' | 'saved'
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState('general');
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
  const [isTopicDiscoveryOpen, setIsTopicDiscoveryOpen] = useState(false);
  const [apiLatency, setApiLatency] = useState(null);
  const [isCached, setIsCached] = useState(false);

  const handleOpenSettings = (tab = 'general') => {
    setSettingsTab(tab);
    setIsSettingsOpen(true);
  };

  // Reset page when category or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchQuery]);

  // Fetch news feed
  const loadFeed = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const start = performance.now();

    try {
      const res = await api.get('/news', {
        params: {
          category: activeCategory,
          q: searchQuery || undefined,
          page: currentPage,
          limit: 14
        }
      });

      const elapsed = Math.round(performance.now() - start);
      setApiLatency(elapsed);

      if (res.success && res.data) {
        const fetchedArticles = res.data.articles || [];
        setArticles(fetchedArticles);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
        setIsCached(Boolean(res.data.meta?.cached));
        setSearchIntent(res.data.meta?.intent || null);

        // Load community votes for current articles
        const ids = fetchedArticles.map((a) => a.id).filter(Boolean);
        if (ids.length > 0 && fetchBatchVotes) {
          fetchBatchVotes(ids);
        }
      } else {
        throw new Error(res.message || 'Unable to retrieve dispatches');
      }
    } catch (err) {
      console.error('Feed retrieval error:', err);
      setError(err);
      setArticles([]);
    } finally {
      setIsLoading(false);
    }
  }, [activeCategory, searchQuery, currentPage, refreshCount, fetchBatchVotes]);

  useEffect(() => {
    if (location.pathname === '/' && currentView === 'feed') {
      loadFeed();
    }
  }, [loadFeed, currentView, location.pathname]);

  const handleNextPage = () => {
    if (currentPage < pagination.totalPages) {
      setCurrentPage((p) => p + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((p) => p - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const showHeadlineSlider = currentPage === 1 && !searchQuery && articles.length > 0;
  const gridArticles = articles;

  const renderFeedContent = () => (
    <>
      {/* Categories Horizontal Bar with Group Tabs */}
      <CategoryNav 
        isLoading={isLoading} 
        onRefresh={triggerRefresh} 
        onOpenTopicDiscovery={() => setIsTopicDiscoveryOpen(true)}
      />

      <main className="container main-content-wrapper">
        {/* Search Query Banner */}
        {searchQuery && (
          <div className="search-banner editorial-card">
            <div className="search-banner-text">
              <span className="search-label">Filtered Search:</span>
              <span className="search-query-value">"{searchQuery}"</span>
              {searchIntent?.detectedLocation && (
                <span className="search-intent-badge location-badge">
                  📍 {searchIntent.detectedLocation.name}
                  {searchIntent.detectedLocation.state && ` (${searchIntent.detectedLocation.state})`}
                </span>
              )}
              {searchIntent?.hasFreshnessIntent && (
                <span className="search-intent-badge freshness-badge">
                  ⚡ Recent 48h
                </span>
              )}
              {searchIntent?.detectedTopic && (
                <span className="search-intent-badge topic-badge">
                  📚 {searchIntent.detectedTopic.toUpperCase()}
                </span>
              )}
              <span className="search-count-pill">
                {pagination.totalArticles} {pagination.totalArticles === 1 ? 'Dispatch' : 'Dispatches'} Found
              </span>
            </div>
            <button
              type="button"
              className="search-reset-btn"
              onClick={() => {
                setSearchQuery('');
                setSearchIntent(null);
              }}
            >
              Clear Search
            </button>
          </div>
        )}

        {/* Error Message if Network or Rate-Limited */}
        {error && <ErrorBanner error={error} onRetry={loadFeed} />}

        {/* Loading State Skeleton */}
        {isLoading ? (
          <SkeletonLoader count={6} />
        ) : articles.length === 0 ? (
          /* Empty State */
          <EmptyState
            type={searchQuery ? 'search' : 'category'}
            query={searchQuery}
            onAction={() => {
              setSearchQuery('');
              loadFeed();
            }}
            onSelectSuggestion={(topic) => {
              setSearchQuery(topic);
            }}
          />
        ) : (
          /* News Content Stream */
          <div className="feed-stream-container">
            {/* Premium Editorial Headline Carousel */}
            {showHeadlineSlider && (
              <HeadlineSlider articles={articles} />
            )}

            {/* Section Subheading */}
            <div className="feed-section-header">
              <div className="section-title-wrapper">
                <Sparkles size={17} className="section-sparkle" aria-hidden="true" />
                <h2 className="section-title">
                  {searchQuery
                    ? 'Relevant Coverage'
                    : activeCategory === 'all'
                    ? 'Latest Wire Dispatches'
                    : `${activeCategory.toUpperCase()} Intelligence`}
                </h2>
              </div>
              <div className="section-meta-indicator">
                <span className="total-stories-count">
                  {pagination.totalArticles} articles retrieved &bull; {isCached ? 'Cached' : `${apiLatency}ms`}
                </span>
              </div>
            </div>

            {/* News Grid */}
            <div className="news-grid-container" id="news-feed-grid">
              {gridArticles.map((article, index) => (
                <NewsCard key={article.id || index} article={article} index={index} />
              ))}
            </div>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="pagination-bar editorial-card" id="feed-pagination-bar">
                <button
                  type="button"
                  className="pagination-btn"
                  id="pagination-prev-btn"
                  onClick={handlePrevPage}
                  disabled={!pagination.hasPrevPage || isLoading}
                  aria-label="Previous Page"
                >
                  <ChevronLeft size={16} />
                  <span>Previous</span>
                </button>

                <div className="pagination-info">
                  <span className="page-current">Page {pagination.currentPage}</span>
                  <span className="page-divider">of</span>
                  <span className="page-total">{pagination.totalPages}</span>
                </div>

                <button
                  type="button"
                  className="pagination-btn"
                  id="pagination-next-btn"
                  onClick={handleNextPage}
                  disabled={!pagination.hasNextPage || isLoading}
                  aria-label="Next Page"
                >
                  <span>Next</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </>
  );

  return (
    <div className="infobullets-app-root">
      {/* Top Fixed Navbar */}
      <Navbar
        onViewSaved={(showSaved) => {
          if (location.pathname !== '/') {
            navigate('/');
          }
          setCurrentView(showSaved ? 'saved' : 'feed');
        }}
        currentView={currentView}
        onOpenPreferences={() => handleOpenSettings('general')}
        onOpenSettings={handleOpenSettings}
        onOpenProfileDrawer={() => setIsProfileDrawerOpen(true)}
      />

      {/* Primary Routing Switch */}
      <Routes>
        <Route 
          path="/" 
          element={
            currentView === 'saved' ? (
              <main className="container main-content-wrapper">
                <SavedArticlesView onBackToFeed={() => setCurrentView('feed')} />
              </main>
            ) : (
              renderFeedContent()
            )
          } 
        />
        <Route path="/article/:id" element={<ArticlePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>

      {/* Editorial Footer */}
      <footer className="editorial-footer">
        <div className="container footer-inner">
          <div className="footer-top-row">
            <div className="footer-brand">
              <span className="footer-brand-name">InfoBullets</span>
              <p className="footer-tagline">
                Real-time technology, artificial intelligence, regional and global market dispatches with ethical attribution, normalized data streams, and canonical publisher routing.
              </p>
            </div>
          </div>

          <div className="footer-bottom-row">
            <p className="footer-copy">
              &copy; {new Date().getFullYear()} InfoBullets &bull; Built with pride by Maple.
            </p>
            <div className="footer-attribution">
              <span>All articles link directly to accredited original publishers.</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Profile & Navigation Side Drawer */}
      <ProfileDrawer
        isOpen={isProfileDrawerOpen}
        onClose={() => setIsProfileDrawerOpen(false)}
        onNavigateHome={() => {
          if (location.pathname !== '/') {
            navigate('/');
          }
          setCurrentView('feed');
          setSearchQuery('');
          setActiveCategory('all');
        }}
        onNavigateSaved={() => {
          if (location.pathname !== '/') {
            navigate('/');
          }
          setCurrentView('saved');
        }}
        onOpenSettings={handleOpenSettings}
      />

      {/* Global Modals */}
      <AuthModal />
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        initialTab={settingsTab}
      />
      <TopicDiscoveryModal
        isOpen={isTopicDiscoveryOpen}
        onClose={() => setIsTopicDiscoveryOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NewsProvider>
          <MainPortal />
        </NewsProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
