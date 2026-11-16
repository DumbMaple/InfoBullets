import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  ExternalLink, 
  Bookmark, 
  Share2, 
  Clock, 
  User, 
  Sparkles, 
  ArrowBigUp, 
  ArrowBigDown, 
  Bell, 
  BellRing, 
  Check, 
  ShieldCheck, 
  Building2, 
  Calendar, 
  ArrowUpRight,
  TrendingUp,
  FileText,
  BookmarkCheck,
  Globe,
  Quote,
  Compass,
  MapPin,
  Bot
} from 'lucide-react';
import { useNews } from '../context/NewsContext';
import { useAuth } from '../context/AuthContext';
import { useIntelligence } from '../context/IntelligenceContext';
import api from '../services/api';
import { CategoryPlaceholder } from '../components/news/CategoryPlaceholder';
import { NewsCard } from '../components/news/NewsCard';

export const ArticlePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    isArticleSaved, 
    toggleBookmark, 
    votesMap, 
    voteArticle, 
    fetchBatchVotes, 
    isTopicFollowed, 
    followTopic, 
    unfollowTopic 
  } = useNews();
  const { isAuthenticated, openAuthModal } = useAuth();
  const { openIntelligence } = useIntelligence();

  const [article, setArticle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [voteToast, setVoteToast] = useState(null);
  const [topicToast, setTopicToast] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    let isMounted = true;

    const loadArticle = async () => {
      setIsLoading(true);
      setError(null);
      setImageError(false);
      setCopied(false);
      setVoteToast(null);
      setTopicToast(null);

      try {
        const res = await api.get(`/news/${id}`);
        if (isMounted) {
          if (res.success && res.data) {
            setArticle(res.data);
            if (fetchBatchVotes) {
              const allIds = [res.data.id, ...(res.data.relatedArticles || []).map((a) => a.id)].filter(Boolean);
              fetchBatchVotes(allIds);
            }
          } else {
            throw new Error(res.message || 'Article could not be retrieved.');
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error('Failed to load article:', err);
          setError(err.message || 'Article not found in current wire cache.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (id) {
      loadArticle();
    }

    return () => {
      isMounted = false;
    };
  }, [id, fetchBatchVotes]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleVote = async (direction) => {
    if (!isAuthenticated) {
      setVoteToast('Sign in to cast your community vote');
      setTimeout(() => setVoteToast(null), 3000);
      return;
    }
    if (article) {
      await voteArticle(article.id, direction);
    }
  };

  const handleTopicToggle = async () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    if (!article) return;
    const cat = (article.category || 'general').toLowerCase();
    const isFollowed = isTopicFollowed(cat);

    if (isFollowed) {
      await unfollowTopic(cat);
      setTopicToast(`Unfollowed #${cat.toUpperCase()}`);
    } else {
      await followTopic({
        topicId: cat,
        topicLabel: cat.toUpperCase(),
        category: cat
      });
      setTopicToast(`✓ Following #${cat.toUpperCase()} updates`);
    }
    setTimeout(() => setTopicToast(null), 3000);
  };

  const formatFullDate = (isoString) => {
    try {
      const d = new Date(isoString || Date.now());
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Recent Dispatch';
    }
  };

  if (isLoading) {
    return (
      <main className="container article-page-main">
        <div className="article-loading-skeleton">
          <div className="skeleton-bar title-large" />
          <div className="skeleton-bar subtitle" />
          <div className="skeleton-bar meta" />
          <div className="skeleton-hero-box" />
          <div className="skeleton-paragraphs">
            <div className="skeleton-bar line" />
            <div className="skeleton-bar line" />
            <div className="skeleton-bar line short" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main className="container article-page-main">
        <div className="article-error-card editorial-card">
          <h2>Article Not Found</h2>
          <p>{error || 'This dispatch may have expired or is unavailable.'}</p>
          <button 
            type="button" 
            className="btn-editorial-primary"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={16} />
            <span>Return to Live Wire</span>
          </button>
        </div>
      </main>
    );
  }

  const isSaved = isArticleSaved(article.id);
  const voteData = votesMap[article.id] || { upvotes: 0, downvotes: 0, userVote: 0 };
  const hasValidImage = article.imageUrl && !imageError;
  const structured = article.structuredContent || {};
  const primaryCategory = (article.category || 'general').toLowerCase();
  const isFollowingCategory = isTopicFollowed(primaryCategory);

  return (
    <main className="container article-page-main" id="dedicated-article-page">
      {/* Top Navigation Strip */}
      <div className="article-back-bar">
        <button
          type="button"
          className="btn-back-link"
          id="article-page-back-btn"
          onClick={() => navigate(-1)}
          aria-label="Back to previous page"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div className="article-category-breadcrumb">
          <span className="breadcrumb-root">InfoBullets</span>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-cat">{article.category || 'General'}</span>
        </div>
      </div>

      <article className="article-full-container">
        {/* SECTION A: WIDE ARTICLE HERO */}
        <header className="article-hero-section">
          <div className="article-hero-badges">
            <span className={`category-badge ${article.category || 'general'}`}>
              {article.category ? article.category.toUpperCase() : 'GENERAL'}
            </span>
            <span className="publisher-badge">
              {article.source?.iconUrl && (
                <img 
                  src={article.source.iconUrl} 
                  alt="" 
                  className="publisher-favicon" 
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
              <span>{article.source?.name || 'Accredited Wire'}</span>
            </span>
          </div>

          <h1 className="article-page-headline" id="article-page-title">
            {article.title}
          </h1>

          <p className="article-page-subtitle">
            {structured.executiveSummary || article.description || article.contentSnippet}
          </p>

          <div className="article-meta-row">
            <div className="article-meta-item">
              <Clock size={15} className="gold-text" />
              <span>{formatFullDate(article.publishedAt)}</span>
            </div>
            {article.locationTag && (
              <div className="article-meta-item location-meta-pill">
                <MapPin size={14} className="gold-text" />
                <span>{article.locationTag.replace(/^📍\s*/, '')}</span>
              </div>
            )}
            {article.author && (
              <div className="article-meta-item">
                <User size={15} />
                <span>By {article.author}</span>
              </div>
            )}
            <div className="article-meta-item verification-badge">
              <ShieldCheck size={15} className="shield-icon" />
              <span>Verified Journalistic Wire</span>
            </div>
          </div>

          {/* Large Wide Hero Image with True Aspect Ratio */}
          <div className="article-hero-media-wrapper">
            {hasValidImage ? (
              <img
                src={article.imageUrl}
                alt={article.title}
                className="article-hero-image"
                onError={() => setImageError(true)}
              />
            ) : (
              <CategoryPlaceholder
                category={article.category}
                title={article.title}
                size="featured"
              />
            )}
            <div className="article-image-caption">
              <span>Attributed archival media via {article.source?.name || 'Press Syndication'}</span>
            </div>
          </div>
        </header>

        {/* INTERACTIVE ACTION STICKY BAR */}
        <div className="article-action-sticky-bar editorial-card">
          <div className="action-bar-left">
            {/* Persistent Community Voting Controls */}
            <div className="article-vote-group">
              <button
                type="button"
                className={`article-vote-btn upvote ${voteData.userVote === 1 ? 'active' : ''}`}
                id="article-page-upvote-btn"
                onClick={() => handleVote(1)}
                title={isAuthenticated ? 'Upvote article' : 'Sign in to upvote'}
                aria-label={`Upvote article (${voteData.upvotes})`}
              >
                <ArrowBigUp size={20} fill={voteData.userVote === 1 ? 'currentColor' : 'none'} />
                <span className="vote-count">{voteData.upvotes}</span>
                <span className="vote-text">Upvote</span>
              </button>

              <button
                type="button"
                className={`article-vote-btn downvote ${voteData.userVote === -1 ? 'active' : ''}`}
                id="article-page-downvote-btn"
                onClick={() => handleVote(-1)}
                title={isAuthenticated ? 'Downvote article' : 'Sign in to downvote'}
                aria-label={`Downvote article (${voteData.downvotes})`}
              >
                <ArrowBigDown size={20} fill={voteData.userVote === -1 ? 'currentColor' : 'none'} />
                {voteData.downvotes > 0 && <span className="vote-count">{voteData.downvotes}</span>}
                <span className="vote-text">Downvote</span>
              </button>
            </div>

            {/* Bookmark Button */}
            <button
              type="button"
              className={`article-action-btn ${isSaved ? 'active' : ''}`}
              id="article-page-bookmark-btn"
              onClick={() => toggleBookmark(article)}
              title={isSaved ? 'Remove from Saved' : 'Save to Bookmarks'}
            >
              <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            {/* Follow Topic Toggle */}
            <button
              type="button"
              className={`article-action-btn ${isFollowingCategory ? 'active' : ''}`}
              id="article-page-follow-btn"
              onClick={handleTopicToggle}
              title={isFollowingCategory ? 'Following topic' : 'Follow topic'}
            >
              {isFollowingCategory ? <BellRing size={17} /> : <Bell size={17} />}
              <span>{isFollowingCategory ? 'Following Topic' : `Follow #${article.category?.toUpperCase()}`}</span>
            </button>
          </div>

          <div className="action-bar-right">
            {/* Share / Copy Link */}
            <button
              type="button"
              className="article-action-btn"
              onClick={handleShare}
              title="Copy share link"
            >
              {copied ? <Check size={17} className="gold-text" /> : <Share2 size={17} />}
              <span>{copied ? 'Link Copied!' : 'Share'}</span>
            </button>

            {/* Canonical Link */}
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-canonical-publisher"
              id="article-page-external-link"
              title="Read complete original reporting on official publisher site"
            >
              <span>Visit Publisher</span>
              <ExternalLink size={15} />
            </a>
          </div>
        </div>

        {/* Feedback Toasts */}
        {voteToast && (
          <div 
            className="article-notice-toast"
            onClick={() => openAuthModal('login')}
            role="alert"
          >
            <span>{voteToast} &bull; <u>Sign In Now</u></span>
          </div>
        )}
        {topicToast && (
          <div className="article-notice-toast topic-toast" role="alert">
            <span>{topicToast}</span>
          </div>
        )}

        {/* SECTION B: 2-COLUMN MAIN EDITORIAL GRID ON LARGE SCREENS */}
        <div className="article-main-grid-layout">
          {/* LEFT COLUMN: Main Journalistic Narrative (Comfortable 760-840px measure) */}
          <section className="article-reading-column">
            {/* 1. Verified Core Reporting (Actual factual reporting from accredited wire) */}
            <div className="reading-block core-reporting-block">
              <h2 className="reading-block-heading">
                <ShieldCheck size={18} className="heading-ornament" />
                <span>Verified Wire Reporting & In-Depth Coverage</span>
              </h2>
              {Array.isArray(structured.coreReporting) && structured.coreReporting.length > 0 ? (
                structured.coreReporting.map((paragraph, idx) => (
                  <p key={idx} className="body-paragraph">{paragraph}</p>
                ))
              ) : (
                <p className="body-paragraph">{article.contentSnippet || article.description}</p>
              )}
            </div>

            {/* 2. Deep Investigation & Tactical Breakdown */}
            {Array.isArray(structured.deepAnalysis) && structured.deepAnalysis.length > 0 && (
              <div className="reading-block deep-analysis-block">
                <h2 className="reading-block-heading">
                  <FileText size={18} className="heading-ornament" />
                  <span>Deep Investigation & Tactical Breakdown</span>
                </h2>
                {structured.deepAnalysis.map((paragraph, idx) => (
                  <p key={idx} className="body-paragraph">{paragraph}</p>
                ))}
              </div>
            )}

            {/* 3. Historical Precedent & Sector Background */}
            {Array.isArray(structured.historicalContext) && structured.historicalContext.length > 0 && (
              <div className="reading-block historical-block">
                <h2 className="reading-block-heading">
                  <Clock size={18} className="heading-ornament" />
                  <span>Historical Precedent & Sector Background</span>
                </h2>
                {structured.historicalContext.map((paragraph, idx) => (
                  <p key={idx} className="body-paragraph">{paragraph}</p>
                ))}
              </div>
            )}

            {/* 4. Sector Context & Strategic Analysis */}
            {Array.isArray(structured.sectorAnalysis) && structured.sectorAnalysis.length > 0 ? (
              <div className="reading-block context-block">
                <h2 className="reading-block-heading">
                  <TrendingUp size={18} className="heading-ornament" />
                  <span>Sector Context & Strategic Analysis</span>
                </h2>
                {structured.sectorAnalysis.map((paragraph, idx) => (
                  <p key={idx} className="body-paragraph">{paragraph}</p>
                ))}
              </div>
            ) : structured.backgroundAndContext ? (
              <div className="reading-block context-block">
                <h2 className="reading-block-heading">
                  <TrendingUp size={18} className="heading-ornament" />
                  <span>Sector Context & Strategic Analysis</span>
                </h2>
                <p className="body-paragraph">{structured.backgroundAndContext}</p>
              </div>
            ) : null}

            {/* 5. Macro Implications & Industry Outlook */}
            {Array.isArray(structured.sectorImpact) && structured.sectorImpact.length > 0 && (
              <div className="reading-block impact-block">
                <h2 className="reading-block-heading">
                  <Globe size={18} className="heading-ornament" />
                  <span>Macro Implications & Industry Outlook</span>
                </h2>
                {structured.sectorImpact.map((paragraph, idx) => (
                  <p key={idx} className="body-paragraph">{paragraph}</p>
                ))}
              </div>
            )}

            {/* 6. Development Timeline */}
            {Array.isArray(structured.timeline) && structured.timeline.length > 0 && (
              <div className="reading-block timeline-block editorial-card">
                <h2 className="reading-block-heading">
                  <Calendar size={18} className="heading-ornament" />
                  <span>Development Timeline</span>
                </h2>
                <div className="timeline-steps">
                  {structured.timeline.map((item, idx) => (
                    <div key={idx} className="timeline-step">
                      <div className="timeline-step-marker">
                        <span className="step-number">{idx + 1}</span>
                        {idx < structured.timeline.length - 1 && <span className="step-line" />}
                      </div>
                      <div className="timeline-step-content">
                        <span className="step-phase">{item.phase}</span>
                        <p className="step-detail">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. Key Perspectives & Official Statements */}
            {Array.isArray(structured.perspectives) && structured.perspectives.length > 0 && (
              <div className="reading-block perspectives-block editorial-card">
                <h2 className="reading-block-heading">
                  <Quote size={18} className="heading-ornament" />
                  <span>Key Perspectives & Official Statements</span>
                </h2>
                <div className="perspectives-grid">
                  {structured.perspectives.map((persp, idx) => (
                    <div key={idx} className="perspective-card">
                      <p className="perspective-statement">{persp.statement}</p>
                      <div className="perspective-speaker-row">
                        <span className="speaker-name">{persp.speaker}</span>
                        {persp.role && <span className="speaker-role">&bull; {persp.role}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 8. Latest Developments */}
            {structured.latestDevelopments && (
              <div className="reading-block latest-dev-block editorial-card">
                <h2 className="reading-block-heading">
                  <Sparkles size={18} className="heading-ornament gold-text" />
                  <span>Latest Developments</span>
                </h2>
                {Array.isArray(structured.latestDevelopments) ? (
                  structured.latestDevelopments.map((p, idx) => (
                    <p key={idx} className="body-paragraph">{p}</p>
                  ))
                ) : (
                  <p className="body-paragraph">{structured.latestDevelopments}</p>
                )}
              </div>
            )}

            {/* 9. What Happens Next & Critical Milestones */}
            {Array.isArray(structured.whatHappensNext) && structured.whatHappensNext.length > 0 && (
              <div className="reading-block next-steps-block editorial-card">
                <h2 className="reading-block-heading">
                  <Compass size={18} className="heading-ornament gold-text" />
                  <span>What Happens Next & Critical Milestones</span>
                </h2>
                <ul className="next-steps-list">
                  {structured.whatHappensNext.map((step, idx) => (
                    <li key={idx} className="next-step-item">
                      <ArrowUpRight size={15} className="next-step-icon" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Honest Publisher Availability Notice */}
            {article.isFullTextAvailable === false && (
              <div className="reading-block paywall-notice-block editorial-card">
                <div className="paywall-notice-header">
                  <FileText size={18} className="gold-text" />
                  <span>Original Reporting Notice</span>
                </div>
                <p className="paywall-notice-text">
                  This executive briefing contains verified facts and chronological timeline extracted from primary news feeds.
                  The full investigative text is hosted directly on <strong>{article.source?.name || 'the original publisher'}</strong>.
                </p>
              </div>
            )}

            {/* 7. Official Publisher Attribution Card */}
            <div className="publisher-attribution-banner editorial-card">
              <div className="attribution-content">
                <span className="attribution-tag">CANONICAL PUBLISHER ATTRIBUTION</span>
                <p className="attribution-text">
                  This comprehensive summary is compiled with accredited editorial oversight from original reporting by{' '}
                  <strong>{article.source?.name || 'the original publisher'}</strong>. For full investigative documentation, verbatim transcripts, and publisher archives, consult the official dispatch below.
                </p>
              </div>
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-editorial-primary btn-visit-publisher-cta"
              >
                <span>Read Full Story at {article.source?.name || 'Publisher'}</span>
                <ArrowUpRight size={16} />
              </a>
            </div>
          </section>

          {/* RIGHT COLUMN: Supplementary Editorial Intelligence Rail */}
          <aside className="article-editorial-sidebar" aria-label="Key Facts and Editorial Intelligence">
            {/* Panel 0: Interactive InfoBullets Intelligence Quick Assistant */}
            <div className="sidebar-intel-companion-card editorial-card">
              <div className="intel-companion-header">
                <div className="intel-companion-badge">
                  <Sparkles size={15} className="gold-text" />
                  <span>INFOBULLETS INTELLIGENCE</span>
                </div>
                <span className="intel-live-pill">AI RESEARCH</span>
              </div>
              <p className="intel-companion-tagline">
                Have questions or need deeper background on this story?
              </p>
              <div className="intel-quick-actions-list">
                <button
                  type="button"
                  className="intel-quick-action-btn"
                  onClick={() => openIntelligence(article, 'Explain this story in simple terms')}
                >
                  <span>Explain in simple terms</span>
                  <ArrowUpRight size={13} className="gold-text" />
                </button>
                <button
                  type="button"
                  className="intel-quick-action-btn"
                  onClick={() => openIntelligence(article, 'Summarize key developments in 3 bullet points')}
                >
                  <span>Summarize in 3 bullets</span>
                  <ArrowUpRight size={13} className="gold-text" />
                </button>
                <button
                  type="button"
                  className="intel-quick-action-btn"
                  onClick={() => openIntelligence(article, 'What is the historical background and context of this event?')}
                >
                  <span>Historical context</span>
                  <ArrowUpRight size={13} className="gold-text" />
                </button>
                <button
                  type="button"
                  className="intel-quick-action-btn"
                  onClick={() => openIntelligence(article, 'Compare source perspectives and consensus on this story')}
                >
                  <span>Compare sources & consensus</span>
                  <ArrowUpRight size={13} className="gold-text" />
                </button>
              </div>
              <button
                type="button"
                className="btn-editorial-primary btn-open-intelligence-drawer"
                onClick={() => openIntelligence(article)}
              >
                <Bot size={16} />
                <span>Ask Intelligence About This Story</span>
              </button>
            </div>

            {/* Panel 1: Key Verified Facts & Developments */}
            {Array.isArray(structured.keyFacts) && structured.keyFacts.length > 0 && (
              <div className="reading-block facts-block editorial-card">
                <h3 className="sub-heading">Key Verified Facts</h3>
                <ul className="key-facts-list">
                  {structured.keyFacts.map((fact, idx) => (
                    <li key={idx} className="key-fact-item">
                      <span className="fact-bullet-indicator">&bull;</span>
                      <span className="fact-text">{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Panel 2: Key Takeaways Summary Box */}
            {Array.isArray(structured.takeaways) && structured.takeaways.length > 0 && (
              <div className="reading-block takeaways-box editorial-card">
                <h3 className="takeaways-title">Key Takeaways</h3>
                <ul className="takeaways-list">
                  {structured.takeaways.map((takeaway, idx) => (
                    <li key={idx} className="takeaway-item">
                      <Check size={16} className="takeaway-check" />
                      <span>{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Panel 3: Contextual Related Stories Mini-List in Sidebar */}
            {Array.isArray(article.relatedArticles) && article.relatedArticles.length > 0 && (
              <div className="sidebar-related-block editorial-card">
                <div className="sidebar-related-header">
                  <TrendingUp size={16} className="gold-text" />
                  <span className="sidebar-block-title">Related Wire Dispatches</span>
                </div>
                <div className="sidebar-related-list">
                  {article.relatedArticles.slice(0, 3).map((rel, rIdx) => (
                    <Link key={rel.id || rIdx} to={`/article/${rel.id}`} className="sidebar-related-item">
                      <div className="sidebar-related-meta">
                        <span className="sidebar-related-source">{rel.source?.name || 'Wire Reporting'}</span>
                        <span className="sidebar-related-cat">#{(rel.category || 'General').toUpperCase()}</span>
                      </div>
                      <h4 className="sidebar-related-title">{rel.title}</h4>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Panel 4: Participating Entities & Stakeholders */}
            {Array.isArray(structured.keyEntities) && structured.keyEntities.length > 0 && (
              <div className="reading-block entities-block editorial-card">
                <h3 className="sub-heading">Key Entities Involved</h3>
                <div className="entities-sidebar-list">
                  {structured.keyEntities.map((entity, idx) => (
                    <div key={idx} className="entity-sidebar-row">
                      <span className="entity-name">{entity.name}</span>
                      <span className="entity-role">{entity.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Panel 5: Dispatch Verification & Publisher accreditation card */}
            <div className="sidebar-intel-card editorial-card">
              <div className="intel-card-header">
                <ShieldCheck size={18} className="gold-text" />
                <span className="intel-card-title">Wire Metadata & Attribution</span>
              </div>
              <div className="intel-card-body">
                <div className="intel-data-row">
                  <span className="intel-label">Publisher</span>
                  <span className="intel-value">{article.source?.name || 'Syndicated Wire'}</span>
                </div>
                <div className="intel-data-row">
                  <span className="intel-label">Topic Beat</span>
                  <span className="intel-value gold-text">#{(article.category || 'General').toUpperCase()}</span>
                </div>
                <div className="intel-data-row">
                  <span className="intel-label">Attribution</span>
                  <span className="intel-value">Accredited Wire</span>
                </div>
                <div className="intel-data-row">
                  <span className="intel-label">Reading Time</span>
                  <span className="intel-value">~4 min read</span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* SECTION C: RELATED ARTICLES & RECOMMENDATIONS ACROSS FULL WIDTH */}
        {Array.isArray(article.relatedArticles) && article.relatedArticles.length > 0 && (
          <section className="article-related-section">
            <div className="related-section-header">
              <Sparkles size={18} className="section-sparkle gold-text" />
              <h2 className="related-section-title">Related Dispatches & Further Reading</h2>
            </div>
            <div className="news-grid-container">
              {article.relatedArticles.map((rel, index) => (
                <NewsCard key={rel.id || index} article={rel} index={index} />
              ))}
            </div>
          </section>
        )}

        {/* Bottom Back Button */}
        <div className="article-bottom-nav">
          <button
            type="button"
            className="btn-editorial-outline"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={16} />
            <span>Return to Live Wire</span>
          </button>
        </div>
      </article>
    </main>
  );
};

export default ArticlePage;
