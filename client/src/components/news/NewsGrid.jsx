import React from 'react';
import { NewsCard } from './NewsCard';

export const NewsGrid = ({ articles = [] }) => {
  if (!articles || articles.length === 0) {
    return null;
  }

  return (
    <div className="news-grid-container" id="news-feed-grid">
      {articles.map((article, index) => (
        <NewsCard key={article.id || index} article={article} index={index} />
      ))}
    </div>
  );
};
