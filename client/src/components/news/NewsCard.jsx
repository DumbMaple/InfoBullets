import React from 'react';
import { Bookmark, ExternalLink, Clock, Share2 } from 'lucide-react';
import { useNews } from '../../context/NewsContext';

export const NewsCard = ({ article, index }) => {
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

  const handleShare = (e) => {
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(article.url);
    }
  };

  return (
    <article
      className="news-card glass-panel"
      id={`news-card-${article.id}`}
      onClick={() => setActiveArticle(article)}
      tabIndex={0}
      role="button"
    >
      {/* Thumbnail Banner */}
      <div className="card-media-wrapper">
        <img
          src={article.imageUrl}
          alt={article.title}
          className="card-image"
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80';
          }}
        />
        <div className="card-badge-row">
          <span className={`category-badge ${article.category || 'general'}`}>
            {article.category || 'General'}
          </span>
        </div>
      </div>

      {/* Content Body */}
      <div className="card-body">
        {/* Source & Date Meta */}
        <div className="card-meta">
          <div className="source-tag">
            {article.source?.iconUrl && (
              <img
                src={article.source.iconUrl}
                alt=""
                className="source-fav"
                onError={(e) => (e.target.style.display = 'none')}
              />
            )}
            <span className="source-label">{article.source?.name || 'Wire Service'}</span>
          </div>
          <div className="card-timestamp">
            <Clock size={12} />
            <span>{formatRelativeTime(article.publishedAt)}</span>
          </div>
        </div>

        {/* Headline */}
        <h2 className="card-title">{article.title}</h2>

        {/* Snippet */}
        <p className="card-description">
          {article.description || article.contentSnippet}
        </p>

        {/* Footer Actions */}
        <div className="card-footer">
          <span className="read-more-link">
            Read story &rarr;
          </span>

          <div className="card-action-buttons">
            <button
              className={`icon-action-btn ${isSaved ? 'active' : ''}`}
              id={`card-bookmark-btn-${article.id}`}
              onClick={(e) => {
                e.stopPropagation();
                toggleBookmark(article);
              }}
              title={isSaved ? 'Remove Bookmark' : 'Save Story'}
            >
              <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
            </button>

            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-action-btn"
              id={`card-external-link-${article.id}`}
              onClick={(e) => e.stopPropagation()}
              title="Open original publisher"
            >
              <ExternalLink size={15} />
            </a>

            <button
              className="icon-action-btn"
              id={`card-share-btn-${article.id}`}
              onClick={handleShare}
              title="Copy URL"
            >
              <Share2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
