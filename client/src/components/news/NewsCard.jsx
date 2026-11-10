import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Clock, ArrowRight } from 'lucide-react';
import { CategoryPlaceholder } from './CategoryPlaceholder';

export const NewsCard = ({ article, index = 0 }) => {
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);

  if (!article) return null;

  const formatRelativeTime = (isoString) => {
    try {
      const diffMs = Date.now() - new Date(isoString).getTime();
      const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
      if (diffHrs < 1) {
        const diffMins = Math.floor(diffMs / (1000 * 60));
        return `${Math.max(1, diffMins)}m ago`;
      }
      if (diffHrs < 24) return `${diffHrs}h ago`;
      const diffDays = Math.floor(diffHrs / 24);
      return `${diffDays}d ago`;
    } catch {
      return 'Recent';
    }
  };

  const handleClick = () => {
    navigate(`/article/${article.id}`);
  };

  const hasValidImage = article.imageUrl && !imageError;

  return (
    <motion.article
      className="news-card editorial-card"
      id={`news-card-${article.id}`}
      onClick={handleClick}
      tabIndex={0}
      role="button"
      aria-label={`Read dispatch: ${article.title}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ 
        duration: 0.38, 
        delay: Math.min((index % 8) * 0.05, 0.3),
        ease: [0.16, 1, 0.3, 1]
      }}
      whileHover={{ y: -3 }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      {/* 1. Large Article Image with consistent aspect ratio */}
      <div className="card-media-wrapper">
        {hasValidImage ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            className="card-image"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <CategoryPlaceholder
            category={article.category}
            title={article.title}
            size="card"
          />
        )}
        {article.locationTag && (
          <div className="card-location-badge">
            <span>{article.locationTag}</span>
          </div>
        )}
      </div>

      <div className="card-body">
        {/* 2. Small Category and Publication Timestamp */}
        <div className="card-meta-strip">
          <span className={`card-category-tag ${article.category || 'general'}`}>
            {article.category ? article.category.toUpperCase() : 'GENERAL'}
          </span>
          <span className="card-meta-divider">&bull;</span>
          <div className="card-time-wrap">
            <Clock size={11} className="card-time-icon" aria-hidden="true" />
            <span className="card-time-text">{formatRelativeTime(article.publishedAt)}</span>
          </div>
          {article.source?.name && (
            <>
              <span className="card-meta-divider">&bull;</span>
              <span className="card-source-name">{article.source.name}</span>
            </>
          )}
        </div>

        {/* 3. Article Headline */}
        <h3 className="card-title" title={article.title}>
          {article.title}
        </h3>

        {/* 4. Exactly the first two lines of available article introduction */}
        <p className="card-intro-two-lines">
          {article.description || 
           article.contentSnippet || 
           'Click to view complete editorial brief, factual context, and canonical sources.'}
        </p>

        {/* 5. Subtle Read Full Story interaction */}
        <div className="card-footer-action">
          <span className="card-read-story-link">
            <span>Read Full Story</span>
            <ArrowRight size={13} className="card-read-arrow" aria-hidden="true" />
          </span>
        </div>
      </div>
    </motion.article>
  );
};

export default NewsCard;
