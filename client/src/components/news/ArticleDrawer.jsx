import React, { useEffect } from 'react';
import { 
  X, 
  ExternalLink, 
  Bookmark, 
  Share2, 
  Clock, 
  User, 
  Sparkles,
  ArrowUpRight 
} from 'lucide-react';
import { useNews } from '../../context/NewsContext';

export const ArticleDrawer = () => {
  const { activeArticle, setActiveArticle, isArticleSaved, toggleBookmark } = useNews();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveArticle(null);
      }
    };
    if (activeArticle) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeArticle, setActiveArticle]);

  if (!activeArticle) return null;

  const isSaved = isArticleSaved(activeArticle.id);

  const formatFullDate = (isoString) => {
    try {
      return new Date(isoString).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Recently published';
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeArticle.url);
    }
  };

  return (
    <div className="drawer-overlay" onClick={() => setActiveArticle(null)}>
      <div
        className="drawer-panel glass-panel"
        id="article-detail-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header Toolbar */}
        <div className="drawer-toolbar">
          <div className="drawer-badge-group">
            <span className={`category-badge ${activeArticle.category || 'general'}`}>
              {activeArticle.category}
            </span>
            <span className="bullet-source-pill">
              {activeArticle.source?.name}
            </span>
          </div>

          <div className="drawer-actions">
            <button
              className={`drawer-action-btn ${isSaved ? 'active' : ''}`}
              id="drawer-bookmark-btn"
              onClick={() => toggleBookmark(activeArticle)}
              title={isSaved ? 'Saved to Bookmarks' : 'Save Story'}
            >
              <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              className="drawer-action-btn"
              id="drawer-share-btn"
              onClick={handleShare}
              title="Copy Story Link"
            >
              <Share2 size={17} />
              <span>Share</span>
            </button>

            <button
              className="drawer-close-btn"
              id="drawer-close-btn"
              onClick={() => setActiveArticle(null)}
              title="Close (Esc)"
            >
              <X size={19} />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="drawer-scroll-body">
          {/* Article Title */}
          <h1 className="drawer-headline">{activeArticle.title}</h1>

          {/* Meta Bar */}
          <div className="drawer-meta-bar">
            <div className="meta-item">
              <Clock size={14} />
              <span>{formatFullDate(activeArticle.publishedAt)}</span>
            </div>
            {activeArticle.author && (
              <div className="meta-item">
                <User size={14} />
                <span>By {activeArticle.author}</span>
              </div>
            )}
          </div>

          {/* Hero Image */}
          {activeArticle.imageUrl && (
            <div className="drawer-media">
              <img
                src={activeArticle.imageUrl}
                alt={activeArticle.title}
                className="drawer-image"
                onError={(e) => (e.target.style.display = 'none')}
              />
            </div>
          )}

          {/* Article Overview & Snippets */}
          <div className="drawer-story-body">
            <div className="bullet-summary-box">
              <div className="bullet-summary-header">
                <Sparkles size={16} className="sparkle-icon" />
                <span>Story Highlights & Intel</span>
              </div>
              <p className="bullet-summary-text">
                {activeArticle.description || activeArticle.contentSnippet}
              </p>
            </div>

            <div className="drawer-paragraphs">
              <p>
                {activeArticle.contentSnippet || activeArticle.description}
              </p>
              <p className="editorial-notice">
                In compliance with publisher attribution standards, InfoBullets aggregates breaking coverage with direct canonical routing. To read the complete investigative reporting, full multimedia content, and original author insights, visit the official publisher dispatch below.
              </p>
            </div>
          </div>

          {/* Big CTA Button to Original Publisher */}
          <div className="drawer-cta-wrapper">
            <a
              href={activeArticle.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-drawer-publisher"
              id="drawer-open-publisher-btn"
            >
              <span>Read Full Story at {activeArticle.source?.name || 'Publisher'}</span>
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
