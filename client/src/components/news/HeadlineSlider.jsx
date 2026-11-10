import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  ArrowRight, 
  Sparkles,
  Pause,
  Play
} from 'lucide-react';
import { CategoryPlaceholder } from './CategoryPlaceholder';

export const HeadlineSlider = ({ articles }) => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [userToggledPause, setUserToggledPause] = useState(false);
  const [imageErrorMap, setImageErrorMap] = useState({});

  const touchStartX = useRef(null);
  const containerRef = useRef(null);

  // Curate 8-12 headlines across diverse categories, avoiding near-duplicates
  const sliderArticles = useMemo(() => {
    if (!articles || articles.length === 0) return [];

    const candidates = articles.filter(
      (a) => a.imageUrl && a.imageUrl.startsWith('http') && !imageErrorMap[a.id]
    );
    const fallbackList = articles.filter((a) => !imageErrorMap[a.id]);
    const sourcePool = candidates.length >= 5 ? candidates : fallbackList;

    const seenCategories = new Map();
    const seenWords = [];
    const selected = [];

    // Helper to detect near-duplicate headlines
    const isNearDuplicate = (title) => {
      const words = (title || '')
        .toLowerCase()
        .replace(/[^a-z0-9]/gi, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 3);
      if (words.length === 0) return false;
      return seenWords.some((existing) => {
        const overlap = words.filter((w) => existing.has(w)).length;
        return overlap / Math.min(words.length, existing.size) >= 0.55;
      });
    };

    // First pass: select authentic lead stories from distinct categories
    for (const art of sourcePool) {
      if (selected.length >= 10) break;
      const cat = art.category || 'general';
      const catCount = seenCategories.get(cat) || 0;

      // Allow max 1-2 per category in lead rotation
      if (catCount >= 2) continue;
      if (isNearDuplicate(art.title)) continue;

      const wordsSet = new Set(
        (art.title || '')
          .toLowerCase()
          .replace(/[^a-z0-9]/gi, ' ')
          .split(/\s+/)
          .filter((w) => w.length > 3)
      );
      seenWords.push(wordsSet);
      seenCategories.set(cat, catCount + 1);
      selected.push(art);
    }

    // If we have fewer than 6, backfill from remaining items
    if (selected.length < 6) {
      for (const art of sourcePool) {
        if (selected.length >= 8) break;
        if (!selected.some((s) => s.id === art.id) && !isNearDuplicate(art.title)) {
          selected.push(art);
        }
      }
    }

    return selected.length > 0 ? selected : articles.slice(0, 6);
  }, [articles, imageErrorMap]);

  const count = sliderArticles.length;

  const handleNext = useCallback(() => {
    if (count <= 1) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % count);
  }, [count]);

  const handlePrev = useCallback(() => {
    if (count <= 1) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goToSlide = (idx) => {
    if (idx === currentIndex || count <= 1) return;
    setDirection(idx > currentIndex ? 1 : -1);
    setCurrentIndex(idx);
  };

  // Autoplay rotation every 4.5 seconds (pause when hovered, focused, or explicitly paused)
  useEffect(() => {
    if (isPaused || userToggledPause || count <= 1) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    const timer = setInterval(() => {
      handleNext();
    }, 4500);

    return () => clearInterval(timer);
  }, [isPaused, userToggledPause, count, handleNext]);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  // Mobile Touch Swipe Handling
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e) => {
    setIsPaused(false);
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchEndX - touchStartX.current;
    if (diff > 45) {
      handlePrev();
    } else if (diff < -45) {
      handleNext();
    }
    touchStartX.current = null;
  };

  if (count === 0) return null;

  const currentArticle = sliderArticles[currentIndex] || sliderArticles[0];
  const hasValidImage = currentArticle.imageUrl && !imageErrorMap[currentArticle.id];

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

  const handleReadFullStory = (e) => {
    e.stopPropagation();
    navigate(`/article/${currentArticle.id}`);
  };

  // Motion slide animation variants
  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 60 : -60,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (dir) => ({
      x: dir > 0 ? -60 : 60,
      opacity: 0
    })
  };

  return (
    <section 
      className="headline-slider-section" 
      aria-label="Featured Editorial Headlines"
      ref={containerRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
    >
      <div className="headline-slider-card editorial-card">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={currentArticle.id || currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.5 }
            }}
            className="headline-slide-grid"
            onClick={handleReadFullStory}
          >
            {/* Left Media Hero Column */}
            <div className="headline-media-column">
              <div className="headline-image-wrapper">
                {hasValidImage ? (
                  <img
                    src={currentArticle.imageUrl}
                    alt={currentArticle.title}
                    className="headline-image"
                    onError={() => {
                      setImageErrorMap((prev) => ({ ...prev, [currentArticle.id]: true }));
                    }}
                  />
                ) : (
                  <CategoryPlaceholder
                    category={currentArticle.category}
                    title={currentArticle.title}
                    size="featured"
                  />
                )}
                <div className="headline-image-overlay" />
                <div className="headline-floating-kicker">
                  <span className="headline-kicker-pill">
                    <Sparkles size={12} className="gold-text" />
                    <span>LEAD DISPATCH &bull; {(currentArticle.category || 'General').toUpperCase()}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right Editorial Story Column */}
            <div className="headline-content-column">
              <div className="headline-content-inner">
                {/* Category & Source Metadata */}
                <div className="headline-meta-row">
                  <span className="headline-source-name">
                    {currentArticle.source?.name || 'Canonical Wire'}
                  </span>
                  <span className="headline-meta-bullet">&bull;</span>
                  <div className="headline-time-wrap">
                    <Clock size={12} className="gold-text" aria-hidden="true" />
                    <span>{formatRelativeTime(currentArticle.publishedAt)}</span>
                  </div>
                </div>

                {/* Main Prominent Headline */}
                <h1 className="headline-main-title" title={currentArticle.title}>
                  {currentArticle.title}
                </h1>

                {/* Exactly 2 lines synopsis */}
                <p className="headline-two-line-intro">
                  {currentArticle.description || 
                   currentArticle.contentSnippet || 
                   'Direct, verified journalistic brief compiled from primary publishing feeds.'}
                </p>

                {/* Action Row: Read Full Story Button & Autoplay Toggle */}
                <div className="headline-action-row">
                  <button
                    type="button"
                    className="btn-read-full-story"
                    onClick={handleReadFullStory}
                    aria-label={`Read full story: ${currentArticle.title}`}
                  >
                    <span>Read Full Story</span>
                    <ArrowRight size={16} className="btn-arrow" />
                  </button>

                  <button
                    type="button"
                    className="btn-carousel-pause-toggle"
                    onClick={(e) => {
                      e.stopPropagation();
                      setUserToggledPause((prev) => !prev);
                    }}
                    title={userToggledPause ? 'Resume carousel autoplay' : 'Pause carousel autoplay'}
                    aria-label={userToggledPause ? 'Resume autoplay' : 'Pause autoplay'}
                  >
                    {userToggledPause ? <Play size={13} /> : <Pause size={13} />}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel Navigation Strip: Prev / Next Buttons & Slide Indicators */}
        <div className="headline-slider-controls" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="carousel-nav-btn prev"
            onClick={handlePrev}
            aria-label="Previous headline story"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="carousel-indicator-dots" role="tablist" aria-label="Headline stories">
            {sliderArticles.map((slide, idx) => (
              <button
                key={slide.id || idx}
                type="button"
                role="tab"
                aria-selected={idx === currentIndex}
                aria-label={`Go to slide ${idx + 1} of ${count}`}
                className={`indicator-dot ${idx === currentIndex ? 'active' : ''}`}
                onClick={() => goToSlide(idx)}
              >
                <span className="dot-inner" />
              </button>
            ))}
          </div>

          <button
            type="button"
            className="carousel-nav-btn next"
            onClick={handleNext}
            aria-label="Next headline story"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeadlineSlider;

