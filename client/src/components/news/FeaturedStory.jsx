import React from 'react';
import { Bookmark, ExternalLink, Clock, ChevronRight, Share2 } from 'lucide-react';
import { useNews } from '../../context/NewsContext';

export const FeaturedStory = ({ article }) => {
  const { setActiveArticle, isArticleSaved, toggleBookmark } = useNews();

  if (!article) return null;

  const isSaved = isArticleSaved(article.id);

  const formatRelativeTime = (isoString) => {
    try {
      const diffMs = Date.now() - new Date(isoString).getTime();
      const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
      if (diffHrs < 1) {
        const diffMins = Math.floor(diffMs / (1000 * 60));
        return `${Math.max(1, diffMins)}m ago`;
      }
      if (diffHrs < 24) return `${diffHrs}h ago`;
      return `${Math.floor(diffHrs / 24)}d ago`;
    } catch {
      return 'Recent';
    }
  };

  const handleCopyLink = (e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(article.url);
  };

  return (
    <section className="featured-story-section">
      <div 
        className="featured-story-card glass-panel" 
        id={`featured-story-${article.id}`}
        onClick={() => setActiveArticle(article)}
      >
        <div className="featured-image-container">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="featured-image"
            loading="eager"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';
            }}
          />
          <div className="featured-image-overlay"></div>
          <div className="featured-category-badge">
            <span className={`category-badge ${article.category || 'technology'}`}>
              Featured Lead • {article.category}
            </span>
          </div>
        </div>

        <div className="featured-content">
          <div className="featured-meta-header">
            <div className="source-info">
              {article.source?.iconUrl && (
                <img
                  src={article.source.iconUrl}
                  alt=""
                  className="source-icon"
                  onError={(e) => (e.target.style.display = 'none')}
                />
              )}
              <span className="source-name">{article.source?.name || 'InfoBullets Wire'}</span>
            </div>
            <div className="time-info">
              <Clock size={13} />
              <span>{formatRelativeTime(article.publishedAt)}</span>
            </div>
          </div>

          <h1 className="featured-headline">{article.title}</h1>

          <p className="featured-snippet">
            {article.description || article.contentSnippet}
          </p>

          <div className="featured-footer-actions">
            <div className="primary-actions">
              <button
                className="btn-editorial-primary"
                id="featured-read-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveArticle(article);
                }}
              >
                <span>Read Story</span>
                <ChevronRight size={16} />
              </button>

              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-editorial-ghost"
                id="featured-external-link"
                onClick={(e) => e.stopPropagation()}
                title="View original publisher"
              >
                <span>Original Source</span>
                <ExternalLink size={14} />
              </a>
            </div>

            <div className="utility-actions">
              <button
                className={`action-icon-btn ${isSaved ? 'saved' : ''}`}
                id={`featured-bookmark-btn-${article.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleBookmark(article);
                }}
                title={isSaved ? 'Remove Bookmark' : 'Save Story'}
              >
                <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
              </button>

              <button
                className="action-icon-btn"
                id="featured-share-btn"
                onClick={handleCopyLink}
                title="Copy article link"
              >
                <Share2 size={17} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
