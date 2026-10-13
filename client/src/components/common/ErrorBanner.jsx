import React from 'react';
import { AlertTriangle, RefreshCw, Clock } from 'lucide-react';

export const ErrorBanner = ({ error, onRetry }) => {
  if (!error) return null;

  const isRateLimit = error.code === 'RATE_LIMIT_EXCEEDED' || error.status === 429;

  return (
    <div
      className={`error-banner-container ${isRateLimit ? 'warning' : 'critical'}`}
      id="feed-error-banner"
    >
      <div className="error-icon-col">
        {isRateLimit ? <Clock size={20} /> : <AlertTriangle size={20} />}
      </div>
      <div className="error-text-col">
        <h4 className="error-title">
          {isRateLimit ? 'API Request Rate Limit Approaching' : 'Unable to Retrieve Live Feed'}
        </h4>
        <p className="error-message">
          {error.message || 'The news gateway encountered a connectivity issue. Cached dispatches may still be browsed.'}
        </p>
      </div>
      {onRetry && (
        <button
          className="btn-retry-glass"
          id="error-retry-btn"
          onClick={onRetry}
        >
          <RefreshCw size={14} />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
};
