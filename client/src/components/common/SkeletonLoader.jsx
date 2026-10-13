import React from 'react';

export const SkeletonLoader = ({ count = 6 }) => {
  return (
    <div className="skeleton-container" id="news-skeleton-loader">
      {/* Featured Story Skeleton */}
      <div className="featured-skeleton glass-panel">
        <div className="featured-skeleton-img skeleton"></div>
        <div className="featured-skeleton-content">
          <div className="skeleton-line sm skeleton"></div>
          <div className="skeleton-line lg skeleton"></div>
          <div className="skeleton-line md skeleton"></div>
          <div className="skeleton-line full skeleton"></div>
          <div className="skeleton-btn-row">
            <div className="skeleton-btn skeleton"></div>
            <div className="skeleton-btn sm skeleton"></div>
          </div>
        </div>
      </div>

      {/* Grid Card Skeletons */}
      <div className="news-grid-container">
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="card-skeleton glass-panel">
            <div className="card-skeleton-img skeleton"></div>
            <div className="card-skeleton-body">
              <div className="skeleton-line sm skeleton"></div>
              <div className="skeleton-line lg skeleton"></div>
              <div className="skeleton-line md skeleton"></div>
              <div className="skeleton-line full skeleton"></div>
              <div className="card-skeleton-footer">
                <div className="skeleton-line xs skeleton"></div>
                <div className="skeleton-icon-group">
                  <div className="skeleton-circle skeleton"></div>
                  <div className="skeleton-circle skeleton"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
