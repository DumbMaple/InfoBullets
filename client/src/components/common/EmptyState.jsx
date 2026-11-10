import React from 'react';
import { Newspaper, Search, Bookmark, RefreshCw } from 'lucide-react';

export const EmptyState = ({ type = 'search', query = '', onAction, onSelectSuggestion }) => {
  const configs = {
    search: {
      icon: Search,
      title: 'No Matching Dispatches Found',
      description: `We couldn't locate any recent news articles matching "${query}". Try searching broader keywords, correcting spelling, or exploring curated topics.`,
      buttonText: 'Reset Search Filter'
    },
    saved: {
      icon: Bookmark,
      title: 'Your Reading List is Empty',
      description: 'Bookmark insightful articles as you explore the live wire to review or study them later.',
      buttonText: 'Explore Breaking Stories'
    },
    category: {
      icon: Newspaper,
      title: 'No Stories in This Beat',
      description: 'No articles were returned for this topic at this moment. Check back in a few minutes or refresh.',
      buttonText: 'Refresh Category'
    }
  };

  const config = configs[type] || configs.search;
  const IconComponent = config.icon;

  const searchSuggestions = [
    'Raipur today',
    'Chhattisgarh politics',
    'Raipur education',
    'Ramayana movie',
    'Artificial Intelligence',
    'India news',
    'Cricket',
    'Space exploration'
  ];

  return (
    <div className="empty-state-wrapper glass-panel" id="empty-state-container">
      <div className="empty-state-icon-circle">
        <IconComponent size={28} />
      </div>
      <h3 className="empty-state-title">{config.title}</h3>
      <p className="empty-state-desc">{config.description}</p>

      {type === 'search' && onSelectSuggestion && (
        <div className="empty-state-suggestions-group">
          <p className="suggestions-prompt">Suggested topics to explore:</p>
          <div className="suggestions-chip-list">
            {searchSuggestions.map((topic) => (
              <button
                key={topic}
                type="button"
                className="suggestion-topic-chip"
                onClick={() => onSelectSuggestion(topic)}
              >
                <span>{topic}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {onAction && (
        <button
          className="btn-editorial-primary"
          id="empty-state-action-btn"
          onClick={onAction}
        >
          <RefreshCw size={15} />
          <span>{config.buttonText}</span>
        </button>
      )}
    </div>
  );
};
