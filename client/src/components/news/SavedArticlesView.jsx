import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Trash2, ExternalLink, ArrowLeft, Search } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { EmptyState } from '../common/EmptyState';
import { CategoryPlaceholder } from './CategoryPlaceholder';

export const SavedArticlesView = ({ onBackToFeed }) => {
  const navigate = useNavigate();
  const { savedArticles, toggleBookmark } = useNews();
  const [filterQuery, setFilterQuery] = useState('');
  const [failedImages, setFailedImages] = useState({});

  const filtered = savedArticles.filter((art) => {
    if (!filterQuery) return true;
    const q = filterQuery.toLowerCase();
    return (
      art.title?.toLowerCase().includes(q) ||
      art.description?.toLowerCase().includes(q) ||
      art.sourceName?.toLowerCase().includes(q)
    );
  });

  const handleImageError = (id) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="saved-view-container" id="saved-articles-view">
      {/* Header Bar */}
      <div className="saved-header-row">
        <button
          type="button"
          className="btn-back-to-feed"
          id="saved-back-btn"
          onClick={onBackToFeed}
        >
          <ArrowLeft size={16} />
          <span>Back to Live Wire</span>
        </button>

        <div className="saved-title-group">
          <h2 className="saved-main-heading">
            <Bookmark size={20} className="heading-icon" />
            <span>Saved Dispatches & Intel</span>
          </h2>
          <span className="saved-count-pill">
            {savedArticles.length} {savedArticles.length === 1 ? 'Dispatch' : 'Dispatches'}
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
              aria-label="Filter saved dispatches"
            />
          </div>
        )}
      </div>

      {/* Grid Content */}
      {savedArticles.length === 0 ? (
        <EmptyState
          type="saved"
          onAction={onBackToFeed}
        />
      ) : filtered.length === 0 ? (
        <div className="saved-no-matches editorial-card">
          <p>No saved dispatches match "{filterQuery}".</p>
          <button
            type="button"
            className="btn-clear-filter"
            onClick={() => setFilterQuery('')}
          >
            Clear Search Filter
          </button>
        </div>
      ) : (
        <div className="news-grid-container" id="saved-articles-grid">
          {filtered.map((article) => {
            const articleId = article.articleId || article.id;
            const hasValidImage = article.imageUrl && !failedImages[articleId];

            return (
              <article
                key={articleId}
                className="news-card editorial-card"
                id={`saved-card-${articleId}`}
                onClick={() => navigate(`/article/${articleId}`)}
                tabIndex={0}
                role="button"
              >
                <div className="card-media-wrapper">
                  {hasValidImage ? (
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="card-image"
                      loading="lazy"
                      onError={() => handleImageError(articleId)}
                    />
                  ) : (
                    <CategoryPlaceholder
                      category={article.category}
                      title={article.title}
                      size="card"
                    />
                  )}

                  <div className="card-badge-row">
                    <span className={`category-badge ${article.category || 'general'}`}>
                      {article.category || 'General'}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="card-meta">
                    <span className="source-label">{article.sourceName || 'Saved Dispatch'}</span>
                  </div>

                  <h3 className="card-title">{article.title}</h3>

                  <p className="card-description">{article.description}</p>

                  <div className="card-footer">
                    <span className="read-more-link">Read full story &rarr;</span>

                    <div className="card-action-buttons">
                      <button
                        type="button"
                        className="icon-action-btn delete-btn"
                        id={`remove-saved-btn-${articleId}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(article);
                        }}
                        title="Remove from saved"
                        aria-label="Remove bookmark"
                      >
                        <Trash2 size={14} />
                      </button>

                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="icon-action-btn external-link"
                        onClick={(e) => e.stopPropagation()}
                        title="Open canonical source in new tab"
                        aria-label="Visit original publisher"
                      >
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
