import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bookmark, 
  ExternalLink, 
  Clock, 
  Share2, 
  Check, 
  ArrowBigUp, 
  ArrowBigDown, 
  Bell,
  BellRing
} from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { useAuth } from '../../context/AuthContext';
import { CategoryPlaceholder } from './CategoryPlaceholder';

export const FeaturedStory = ({ article }) => {
  const navigate = useNavigate();
  const { 
    isArticleSaved, 
    toggleBookmark, 
    votesMap, 
    voteArticle, 
    isTopicFollowed, 
    followTopic, 
    unfollowTopic 
  } = useNews();
  const { isAuthenticated, openAuthModal } = useAuth();
  
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [voteToast, setVoteToast] = useState(null);

  if (!article) return null;

  const isSaved = isArticleSaved(article.id);
  const voteData = votesMap[article.id] || { upvotes: 0, downvotes: 0, userVote: 0 };
  const primaryTopic = (article.category || 'general').toLowerCase();
  const isFollowing = isTopicFollowed(primaryTopic);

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

  const handleCopyLink = (e) => {
    e.stopPropagation();
    if (navigator.clipboard) {
      const fullUrl = `${window.location.origin}/article/${article.id}`;
      navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleVote = async (e, direction) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      setVoteToast('Sign in to vote');
      setTimeout(() => setVoteToast(null), 2500);
      return;
    }
    await voteArticle(article.id, direction);
  };

  const handleFollowToggle = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    if (isFollowing) {
      await unfollowTopic(primaryTopic);
    } else {
      await followTopic({
        topicId: primaryTopic,
        topicLabel: primaryTopic.toUpperCase(),
        category: primaryTopic
      });
    }
  };

  const handleClick = () => {
    navigate(`/article/${article.id}`);
  };

  const hasValidImage = article.imageUrl && !imageError;

  return (
    <section className="featured-story-section" aria-label="Featured Story">
      <div 
        className="featured-story-card editorial-card" 
        id={`featured-story-${article.id}`}
        onClick={handleClick}
        role="button"
        tabIndex={0}
      >
        {/* Left Column: Media Hero */}
        <div className="featured-image-container">
          {hasValidImage ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              className="featured-image"
              onError={() => setImageError(true)}
            />
          ) : (
            <CategoryPlaceholder
              category={article.category}
              title={article.title}
              size="featured"
            />
          )}
          <div className="featured-category-badge-wrap">
            <span className={`featured-badge ${article.category || 'general'}`}>
              TOP DISPATCH &bull; {article.category ? article.category.toUpperCase() : 'GENERAL'}
            </span>
          </div>
        </div>

        {/* Right Column: Editorial Copy */}
        <div className="featured-content">
          <div className="featured-header-row">
            <span className="featured-lead-kicker">EDITORIAL LEAD DISPATCH</span>
            <div className="featured-actions-cluster">
              {/* Topic Follow Indicator */}
              <button
                type="button"
                className={`btn-topic-pill ${isFollowing ? 'active' : ''}`}
                onClick={handleFollowToggle}
                title={isFollowing ? 'Following topic updates' : 'Follow topic updates'}
              >
                {isFollowing ? <BellRing size={13} /> : <Bell size={13} />}
                <span>{isFollowing ? 'Following' : `Follow #${primaryTopic.toUpperCase()}`}</span>
              </button>

              {/* Share Link */}
              <button
                type="button"
                className="icon-action-btn"
                onClick={handleCopyLink}
                title={copied ? 'Link copied!' : 'Share article'}
                aria-label="Share article"
              >
                {copied ? <Check size={15} className="copied-icon" /> : <Share2 size={15} />}
              </button>

              {/* Bookmark Toggle */}
              <button
                type="button"
                className={`icon-action-btn ${isSaved ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleBookmark(article);
                }}
                title={isSaved ? 'Saved to bookmarks' : 'Save story'}
                aria-label={isSaved ? 'Saved to bookmarks' : 'Save story'}
              >
                <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          <h2 className="featured-headline" id="featured-story-title">
            {article.title}
          </h2>

          <p className="featured-synopsis">
            {article.description || article.contentSnippet || 'Comprehensive investigative coverage available in full dispatch view.'}
          </p>

          {/* Persistent Community Voting Control */}
          <div className="featured-voting-row" onClick={(e) => e.stopPropagation()}>
            <div className="community-vote-actions">
              <button
                type="button"
                className={`vote-btn-pill upvote ${voteData.userVote === 1 ? 'active' : ''}`}
                id="featured-upvote-btn"
                onClick={(e) => handleVote(e, 1)}
                title={isAuthenticated ? 'Upvote story' : 'Sign in to upvote'}
                aria-label={`Upvote story (${voteData.upvotes})`}
              >
                <ArrowBigUp size={18} fill={voteData.userVote === 1 ? 'currentColor' : 'none'} />
                <span className="vote-count">{voteData.upvotes}</span>
                <span className="vote-label-text">Upvote</span>
              </button>

              <button
                type="button"
                className={`vote-btn-pill downvote ${voteData.userVote === -1 ? 'active' : ''}`}
                id="featured-downvote-btn"
                onClick={(e) => handleVote(e, -1)}
                title={isAuthenticated ? 'Downvote story' : 'Sign in to downvote'}
                aria-label={`Downvote story (${voteData.downvotes})`}
              >
                <ArrowBigDown size={18} fill={voteData.userVote === -1 ? 'currentColor' : 'none'} />
                {voteData.downvotes > 0 && <span className="vote-count">{voteData.downvotes}</span>}
                <span className="vote-label-text">Downvote</span>
              </button>
            </div>

            <div className="featured-meta-pill">
              <Clock size={13} />
              <span>{formatRelativeTime(article.publishedAt)}</span>
              <span className="meta-bullet">&bull;</span>
              <span>{article.source?.name || 'Accredited Bureau'}</span>
            </div>
          </div>

          {voteToast && (
            <div 
              className="featured-vote-toast"
              onClick={(e) => {
                e.stopPropagation();
                openAuthModal('login');
              }}
            >
              <span>{voteToast} &bull; <u>Sign In</u></span>
            </div>
          )}

          <div className="featured-footer-row">
            <div className="featured-cta">
              <span>Read dedicated article &rarr;</span>
            </div>

            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-external-source"
              onClick={(e) => e.stopPropagation()}
              title="Visit original publisher site"
            >
              <span>Publisher Site</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
