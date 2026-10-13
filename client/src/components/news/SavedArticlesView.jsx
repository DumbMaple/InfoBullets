import React, { useState } from 'react';
import { Bookmark, Trash2, ExternalLink, ArrowLeft, Search } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { EmptyState } from '../common/EmptyState';

export const SavedArticlesView = ({ onBackToFeed }) => {
  const { savedArticles, toggleBookmark, setActiveArticle } = useNews();
  const [filterQuery, setFilterQuery] = useState('');

  const filtered = savedArticles.filter((art) => {
    if (!filterQuery) return true;
    const q = filterQuery.toLowerCase();
    return (
      art.title?.toLowerCase().includes(q) ||
      art.description?.toLowerCase().includes(q) ||
      art.sourceName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="saved-view-container" id="saved-articles-view">
      {/* Header bar */}
      <div className="saved-header-row">
        <button
          className="btn-back-to-feed"
          id="saved-back-btn"
          onClick={onBackToFeed}
        >
          <ArrowLeft size={16} />
          <span>Back to Live Wire</span>
        </button>

        <div className="saved-title-group">
          <h2 className="saved-main-heading">
            <Bookmark size={22} className="heading-icon" />
            <span>Saved Dispatches & Intel</span>
          </h2>
          <span className="saved-count-pill">
            {savedArticles.length} {savedArticles.length === 1 ? 'Story' : 'Stories'}
          </span>
        </div>

        {savedArticles.length > 0 && (
          <div className="saved-filter-wrapper">
            <Search size={15} className="filter-icon" />
            <input
              id="saved-filter-input"
              type="text"
              placeholder="Filter saved dispatches..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="saved-filter-input"
            />
          </div>
        )}
      </div>

      {/* Body */}
      {savedArticles.length === 0 ? (
        <EmptyState type="saved" onAction={onBackToFeed} />
      ) : filtered.length === 0 ? (
        <div className="no-filter-match glass-panel">
          <p>No saved articles match "{filterQuery}".</p>
          <button
            className="btn-editorial-ghost"
            onClick={() => setFilterQuery('')}
          >
            Clear Filter
          </button>
        </div>
      ) : (
        <div className="news-grid-container" id="saved-articles-grid">
          {filtered.map((article) => (
            <article
              key={article.articleId || article.id}
              className="news-card glass-panel"
              id={`saved-card-${article.articleId || article.id}`}
              onClick={() => setActiveArticle(article)}
              tabIndex={0}
              role="button"
            >
              {article.imageUrl && (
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
              )}

              <div className="card-body">
                <div className="card-meta">
                  <span className="source-label">{article.sourceName || 'Saved Item'}</span>
                </div>

                <h3 className="card-title">{article.title}</h3>

                <p className="card-description">{article.description}</p>

                <div className="card-footer">
                  <span className="read-more-link">Read synopsis &rarr;</span>

                  <div className="card-action-buttons">
                    <button
                      className="icon-action-btn delete-btn"
                      id={`remove-saved-btn-${article.articleId || article.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(article);
                      }}
                      title="Remove from saved"
                    >
                      <Trash2 size={15} />
                    </button>

                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="icon-action-btn"
                      onClick={(e) => e.stopPropagation()}
                      title="View original publisher"
                    >
                      <ExternalLink size={15} />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
