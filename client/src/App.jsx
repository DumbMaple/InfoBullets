import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NewsProvider, useNews } from './context/NewsContext';
import { Navbar } from './components/layout/Navbar';
import { CategoryNav } from './components/layout/CategoryNav';
import { FeaturedStory } from './components/news/FeaturedStory';
import { NewsCard } from './components/news/NewsCard';
import { ArticleDrawer } from './components/news/ArticleDrawer';
import { SavedArticlesView } from './components/news/SavedArticlesView';
import { SkeletonLoader } from './components/common/SkeletonLoader';
import { EmptyState } from './components/common/EmptyState';
import { ErrorBanner } from './components/common/ErrorBanner';
import { AuthModal } from './components/auth/AuthModal';
import { PreferencesModal } from './components/auth/PreferencesModal';
import api from './services/api';
import { 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  Layers 
} from 'lucide-react';

const MainPortal = () => {
  const { 
    activeCategory, 
    searchQuery, 
    setSearchQuery, 
    refreshCount, 
    triggerRefresh 
  } = useNews();

  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalArticles: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [currentView, setCurrentView] = useState('feed'); // 'feed' | 'saved'
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [apiLatency, setApiLatency] = useState(null);
  const [isCached, setIsCached] = useState(false);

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
          limit: 16
        }
      });

      const elapsed = Math.round(performance.now() - start);
      setApiLatency(elapsed);

      if (res.success && res.data) {
        setArticles(res.data.articles || []);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
        setIsCached(Boolean(res.data.meta?.cached));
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
  }, [activeCategory, searchQuery, currentPage, refreshCount]);

  useEffect(() => {
    if (currentView === 'feed') {
      loadFeed();
    }
  }, [loadFeed, currentView]);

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

  const leadArticle = articles.length > 0 && currentPage === 1 && !searchQuery ? articles[0] : null;
  const gridArticles = leadArticle ? articles.slice(1) : articles;

  return (
    <div className="infobullets-app-root">
      {/* Top Fixed Navbar */}
      <Navbar
        onViewSaved={(showSaved) => setCurrentView(showSaved ? 'saved' : 'feed')}
        currentView={currentView}
        onOpenPreferences={() => setIsPreferencesOpen(true)}
      />

      {/* Main View Area */}
      {currentView === 'saved' ? (
        <main className="container main-content-wrapper">
          <SavedArticlesView onBackToFeed={() => setCurrentView('feed')} />
        </main>
      ) : (
        <>
          {/* Categories Horizontal Bar */}
          <CategoryNav isLoading={isLoading} onRefresh={triggerRefresh} />

          <main className="container main-content-wrapper">
            {/* Search Query Banner */}
            {searchQuery && (
              <div className="search-banner glass-panel">
                <div className="search-banner-text">
                  <span className="search-label">Search Results:</span>
                  <span className="search-query-value">"{searchQuery}"</span>
                  <span className="search-count-pill">
                    {pagination.totalArticles} {pagination.totalArticles === 1 ? 'Dispatch' : 'Dispatches'}
                  </span>
                </div>
                <button
                  className="search-reset-btn"
                  onClick={() => setSearchQuery('')}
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
              />
            ) : (
              /* News Content Stream */
              <div className="feed-stream-container">
                {/* Featured Hero Story */}
                {leadArticle && (
                  <FeaturedStory article={leadArticle} />
                )}

                {/* Section Subheading */}
                <div className="feed-section-header">
                  <div className="section-title-wrapper">
                    <Sparkles size={18} className="section-sparkle" />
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
                      {pagination.totalArticles} stories verified • {isCached ? 'Cached' : `${apiLatency}ms`}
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
                  <div className="pagination-bar glass-panel" id="feed-pagination-bar">
                    <button
                      className="pagination-btn"
                      id="pagination-prev-btn"
                      onClick={handlePrevPage}
                      disabled={!pagination.hasPrevPage || isLoading}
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
                      className="pagination-btn"
                      id="pagination-next-btn"
                      onClick={handleNextPage}
                      disabled={!pagination.hasNextPage || isLoading}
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
      )}

      {/* Editorial Footer */}
      <footer className="editorial-footer">
        <div className="container footer-inner">
          <div className="footer-top-row">
            <div className="footer-brand">
              <span className="footer-brand-name">InfoBullets</span>
              <p className="footer-tagline">
                Aggregating real-time technology, artificial intelligence, and global news with ethical attribution and safe data normalization.
              </p>
            </div>

            <div className="footer-badges">
              <div className="tech-badge">
                <Zap size={13} />
                <span>Swappable Provider Adapter Interface</span>
              </div>
              <div className="tech-badge">
                <ShieldCheck size={13} />
                <span>Encrypted JWT & Express Proxy</span>
              </div>
              <div className="tech-badge">
                <Layers size={13} />
                <span>Compound Index {`{userId: 1, articleId: 1}`}</span>
              </div>
            </div>
          </div>

          <div className="footer-bottom-row">
            <p className="footer-copy">
              &copy; {new Date().getFullYear()} InfoBullets Portal — Built by Priya Sain for Web Development Semester Project.
            </p>
            <div className="footer-attribution">
              <span>Articles link directly to accredited original publishers.</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Global Modals & Drawers */}
      <ArticleDrawer />
      <AuthModal />
      <PreferencesModal
        isOpen={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <NewsProvider>
        <MainPortal />
      </NewsProvider>
    </AuthProvider>
  );
}
