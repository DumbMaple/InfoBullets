import React from 'react';
import { Newspaper, Search, Bookmark, RefreshCw } from 'lucide-react';

export const EmptyState = ({ type = 'search', query = '', onAction }) => {
  const configs = {
    search: {
      icon: Search,
      title: 'No Matching Dispatches Found',
      description: `We couldn't locate any recent news articles matching "${query}". Try searching broader keywords or selecting a category.`,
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

  return (
    <div className="empty-state-wrapper glass-panel" id="empty-state-container">
      <div className="empty-state-icon-circle">
        <IconComponent size={28} />
      </div>
      <h3 className="empty-state-title">{config.title}</h3>
      <p className="empty-state-desc">{config.description}</p>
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
