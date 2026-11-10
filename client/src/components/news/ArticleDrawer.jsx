import React, { useEffect, useState } from 'react';
import { 
  X, 
  ExternalLink, 
  Bookmark, 
  Share2, 
  Clock, 
  User, 
  Sparkles,
  ArrowUpRight,
  Check,
  Bell,
  BellRing,
  ArrowBigUp,
  ArrowBigDown,
  Tag,
  CheckCircle2,
  Info
} from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { useAuth } from '../../context/AuthContext';
import { CategoryPlaceholder } from './CategoryPlaceholder';

export const ArticleDrawer = ({ onOpenSettings }) => {
  const { 
    activeArticle, 
    setActiveArticle, 
    isArticleSaved, 
    toggleBookmark,
    votesMap,
    voteArticle,
    followedTopics,
    followTopic,
    unfollowTopic,
    isTopicFollowed
  } = useNews();
  const { isAuthenticated, openAuthModal } = useAuth();

  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showTopicReview, setShowTopicReview] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [voteToast, setVoteToast] = useState(null);
  const [topicToast, setTopicToast] = useState(null);

  useEffect(() => {
    setImageError(false);
    setCopied(false);
    setShowTopicReview(false);
    setVoteToast(null);
    setTopicToast(null);

    if (activeArticle) {
      const primaryCat = (activeArticle.category || 'general').toLowerCase();
      setSelectedTopicId(primaryCat);
    }
  }, [activeArticle]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showTopicReview) {
          setShowTopicReview(false);
        } else {
          setActiveArticle(null);
        }
      }
    };
    if (activeArticle) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeArticle, showTopicReview, setActiveArticle]);

  if (!activeArticle) return null;

  const isSaved = isArticleSaved(activeArticle.id);
  const voteData = votesMap[activeArticle.id] || { upvotes: 0, downvotes: 0, userVote: 0 };

  // Generate candidate topics for review
  const candidateTopics = [];
  const articleCategory = (activeArticle.category || 'general').toLowerCase();
  
  // 1. Primary category
  candidateTopics.push({
    id: articleCategory,
    label: (activeArticle.category || 'General').toUpperCase(),
    type: 'category'
  });

  // 2. Extracted topic tags from backend normalizer
  if (Array.isArray(activeArticle.topicTags)) {
    activeArticle.topicTags.forEach((tag) => {
      const cleanId = tag.toLowerCase().replace(/[^a-z0-9_-]/g, '');
      if (cleanId && !candidateTopics.some((t) => t.id === cleanId)) {
        candidateTopics.push({
          id: cleanId,
          label: tag.toUpperCase(),
          type: 'tag'
        });
      }
    });
  }

  // 3. Fallback extraction from title keywords if few tags exist
  if (candidateTopics.length < 2 && activeArticle.title) {
    const commonTopics = [
      'ai', 'isro', 'nasa', 'apple', 'google', 'microsoft', 'tesla',
      'india', 'markets', 'economy', 'crypto', 'bollywood', 'cricket',
      'gaming', 'space', 'health', 'climate'
    ];
    const lowerTitle = activeArticle.title.toLowerCase();
    commonTopics.forEach((t) => {
      if (lowerTitle.includes(t) && !candidateTopics.some((c) => c.id === t)) {
        candidateTopics.push({
          id: t,
          label: t.toUpperCase(),
          type: 'tag'
        });
      }
    });
  }

  const isCurrentArticleFollowed = candidateTopics.some((t) => isTopicFollowed(t.id));
  const activeSelectedTopic = candidateTopics.find((t) => t.id === selectedTopicId) || candidateTopics[0];
  const isSelectedTopicFollowed = activeSelectedTopic ? isTopicFollowed(activeSelectedTopic.id) : false;

  const formatFullDate = (isoString) => {
    try {
      return new Date(isoString).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Recently published';
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeArticle.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleVote = async (direction) => {
    if (!isAuthenticated) {
      setVoteToast('Sign in to cast your community vote');
      setTimeout(() => setVoteToast(null), 3000);
      return;
    }
    await voteArticle(activeArticle.id, direction);
  };

  const handleToggleTopicFollow = async () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }

    if (!activeSelectedTopic) return;

    if (isSelectedTopicFollowed) {
      const ok = await unfollowTopic(activeSelectedTopic.id);
      if (ok) {
        setTopicToast(`Unfollowed topic #${activeSelectedTopic.label}`);
        setTimeout(() => setTopicToast(null), 3000);
      }
    } else {
      const ok = await followTopic({
        topicId: activeSelectedTopic.id,
        topicLabel: activeSelectedTopic.label,
        category: activeArticle.category || 'general'
      });
      if (ok) {
        setTopicToast(`✓ Following #${activeSelectedTopic.label} updates`);
        setTimeout(() => setTopicToast(null), 3500);
      }
    }
  };

  const hasValidImage = activeArticle.imageUrl && !imageError;

  return (
    <div 
      className="drawer-overlay" 
      onClick={() => setActiveArticle(null)}
      role="dialog"
      aria-modal="true"
      aria-label="Article Details"
    >
      <div
        className="drawer-panel editorial-card"
        id="article-detail-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header Toolbar */}
        <div className="drawer-toolbar">
          <div className="drawer-badge-group">
            <span className={`category-badge ${activeArticle.category || 'general'}`}>
              {activeArticle.category || 'General'}
            </span>
            <span className="bullet-source-pill">
              {activeArticle.source?.name || 'Wire Dispatch'}
            </span>
          </div>

          <div className="drawer-actions">
            {/* Follow Topic Bell Button */}
            <button
              type="button"
              className={`drawer-action-btn ${isCurrentArticleFollowed ? 'active' : ''}`}
              id="drawer-follow-topic-btn"
              onClick={() => setShowTopicReview(!showTopicReview)}
              title={isCurrentArticleFollowed ? 'Managing followed topic' : 'Follow topic updates'}
              aria-label="Follow topic updates"
            >
              {isCurrentArticleFollowed ? <BellRing size={16} /> : <Bell size={16} />}
              <span>{isCurrentArticleFollowed ? 'Following' : 'Follow topic'}</span>
            </button>

            {/* Bookmark Button */}
            <button
              type="button"
              className={`drawer-action-btn ${isSaved ? 'active' : ''}`}
              id="drawer-bookmark-btn"
              onClick={() => toggleBookmark(activeArticle)}
              title={isSaved ? 'Saved to Bookmarks' : 'Save Story'}
            >
              <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            {/* Share Button */}
            <button
              type="button"
              className="drawer-action-btn"
              id="drawer-share-btn"
              onClick={handleShare}
              title="Copy Story Link"
            >
              {copied ? <Check size={16} /> : <Share2 size={16} />}
              <span>{copied ? 'Copied' : 'Share'}</span>
            </button>

            {/* Close Button */}
            <button
              type="button"
              className="drawer-close-btn"
              id="drawer-close-btn"
              onClick={() => setActiveArticle(null)}
              title="Close (Esc)"
              aria-label="Close article modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Topic Review Flyout / Dialog */}
        {showTopicReview && (
          <div className="drawer-topic-review-panel">
            <div className="topic-review-header">
              <div className="topic-review-title">
                <Bell size={16} className="topic-review-bell-icon" />
                <span>Follow Story Topics & In-App Alerts</span>
              </div>
              <button 
                type="button" 
                className="topic-review-close"
                onClick={() => setShowTopicReview(false)}
                aria-label="Close topic review"
              >
                <X size={15} />
              </button>
            </div>

            <p className="topic-review-hint">
              Review and select the topic you want to follow. You'll receive instant in-app alerts in InfoBullets when new stories are indexed.
            </p>

            <div className="topic-candidate-chips">
              {candidateTopics.map((cand) => {
                const isSelected = selectedTopicId === cand.id;
                const isSubscribed = isTopicFollowed(cand.id);

                return (
                  <button
                    key={cand.id}
                    type="button"
                    className={`topic-candidate-chip ${isSelected ? 'selected' : ''} ${isSubscribed ? 'subscribed' : ''}`}
                    onClick={() => setSelectedTopicId(cand.id)}
                  >
                    <Tag size={12} />
                    <span>#{cand.label}</span>
                    {isSubscribed && <Check size={12} className="chip-check" />}
                  </button>
                );
              })}
            </div>

            <div className="topic-review-actions">
              <button
                type="button"
                className={`btn-topic-confirm ${isSelectedTopicFollowed ? 'unfollow' : 'follow'}`}
                id="drawer-topic-toggle-submit-btn"
                onClick={handleToggleTopicFollow}
              >
                {isSelectedTopicFollowed ? (
                  <>
                    <X size={15} />
                    <span>Unfollow #{activeSelectedTopic?.label}</span>
                  </>
                ) : (
                  <>
                    <BellRing size={15} />
                    <span>Follow #{activeSelectedTopic?.label}</span>
                  </>
                )}
              </button>

              <div className="topic-delivery-notice">
                <Info size={13} />
                <span>In-app alerts are delivered to Notifications. Browser push is optional in Settings.</span>
              </div>
            </div>

            {topicToast && (
              <div className="topic-review-toast">
                <CheckCircle2 size={14} />
                <span>{topicToast}</span>
              </div>
            )}
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="drawer-scroll-body">
          {/* Article Title */}
          <h1 className="drawer-headline">{activeArticle.title}</h1>

          {/* Meta Bar */}
          <div className="drawer-meta-bar">
            <div className="meta-item">
              <Clock size={14} />
              <span>{formatFullDate(activeArticle.publishedAt)}</span>
            </div>
            {activeArticle.author && (
              <div className="meta-item">
                <User size={14} />
                <span>By {activeArticle.author}</span>
              </div>
            )}
          </div>

          {/* Community Voting Bar */}
          <div className="drawer-community-voting-bar">
            <div className="drawer-vote-controls">
              <button
                type="button"
                className={`drawer-vote-btn upvote ${voteData.userVote === 1 ? 'active' : ''}`}
                onClick={() => handleVote(1)}
                title={isAuthenticated ? 'Upvote story' : 'Sign in to upvote'}
                aria-label={`Upvote story (${voteData.upvotes})`}
              >
                <ArrowBigUp size={18} fill={voteData.userVote === 1 ? 'currentColor' : 'none'} />
                <span className="vote-count">{voteData.upvotes}</span>
                <span className="vote-label">Upvote</span>
              </button>

              <button
                type="button"
                className={`drawer-vote-btn downvote ${voteData.userVote === -1 ? 'active' : ''}`}
                onClick={() => handleVote(-1)}
                title={isAuthenticated ? 'Downvote story' : 'Sign in to downvote'}
                aria-label={`Downvote story (${voteData.downvotes})`}
              >
                <ArrowBigDown size={18} fill={voteData.userVote === -1 ? 'currentColor' : 'none'} />
                {voteData.downvotes > 0 && <span className="vote-count">{voteData.downvotes}</span>}
                <span className="vote-label">Downvote</span>
              </button>
            </div>

            <div className="drawer-vote-meta">
              <span className="drawer-vote-note">Community Verified Score</span>
              <span className="drawer-vote-sub">One active vote per member &bull; Real-time server aggregate</span>
            </div>
          </div>

          {voteToast && (
            <div 
              className="drawer-vote-toast"
              onClick={() => openAuthModal('login')}
              role="alert"
            >
              <span>{voteToast} &bull; <u>Click to Sign In</u></span>
            </div>
          )}

          {/* Media Header with CategoryPlaceholder Fallback */}
          <div className="drawer-media">
            {hasValidImage ? (
              <img
                src={activeArticle.imageUrl}
                alt={activeArticle.title}
                className="drawer-image"
                onError={() => setImageError(true)}
              />
            ) : (
              <CategoryPlaceholder
                category={activeArticle.category}
                title={activeArticle.title}
                size="featured"
              />
            )}
          </div>

          {/* Article Overview & Snippets */}
          <div className="drawer-story-body">
            <div className="bullet-summary-box">
              <div className="bullet-summary-header">
                <Sparkles size={16} className="sparkle-icon" />
                <span>Editorial Dispatch Overview</span>
              </div>
              <p className="bullet-summary-text">
                {activeArticle.description || activeArticle.contentSnippet || 'Full coverage available directly on official publisher.'}
              </p>
            </div>

            <div className="drawer-paragraphs">
              <p>
                {activeArticle.contentSnippet || activeArticle.description}
              </p>
              <p className="editorial-notice">
                In compliance with publisher attribution standards, InfoBullets aggregates breaking coverage with direct canonical routing. To read the complete investigative reporting, full multimedia content, and original author insights, visit the official publisher dispatch below.
              </p>
            </div>
          </div>

          {/* Big CTA Button to Original Publisher */}
          <div className="drawer-cta-wrapper">
            <a
              href={activeArticle.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-drawer-publisher"
              id="drawer-open-publisher-btn"
            >
              <span>Read Full Story at {activeArticle.source?.name || 'Publisher'}</span>
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleDrawer;
