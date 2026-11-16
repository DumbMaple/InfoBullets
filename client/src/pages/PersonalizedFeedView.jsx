import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Compass, 
  MapPin, 
  Clock, 
  TrendingUp, 
  BookOpen, 
  ShieldCheck, 
  Sliders, 
  ArrowRight,
  Flame,
  Layers,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { NewsCard } from '../components/news/NewsCard';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export const PersonalizedFeedView = ({ onOpenPreferences, onOpenAuth }) => {
  const { user, isAuthenticated } = useAuth();
  const [sections, setSections] = useState(null);
  const [meta, setMeta] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPersonalizedFeed = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get('/news/personalized');
      if (res.success && res.data) {
        setSections(res.data.sections);
        setMeta(res.data.meta);
      } else {
        throw new Error(res.message || 'Unable to load personalized feed.');
      }
    } catch (err) {
      console.error('Personalized feed error:', err);
      setError(err.message || 'Unable to retrieve personalized briefing.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPersonalizedFeed();
  }, [user]);

  if (isLoading) {
    return (
      <div className="personalized-view-container container">
        <div className="personalized-loading-strip editorial-card">
          <RefreshCw size={20} className="gold-text spin-icon" />
          <span>Curating your tailored intelligence briefing...</span>
        </div>
      </div>
    );
  }

  if (error || !sections) {
    return (
      <div className="personalized-view-container container">
        <div className="editorial-card p-6 text-center">
          <h3>Personalized Feed Unavailable</h3>
          <p>{error || 'Unable to load your tailored stream.'}</p>
          <button 
            type="button" 
            className="btn-editorial-primary mt-4" 
            onClick={fetchPersonalizedFeed}
          >
            Retry Feed
          </button>
        </div>
      </div>
    );
  }

  const {
    dailyBriefing = [],
    forYou = [],
    yourTopics = [],
    regionalPulse = [],
    breakingDevelopments = [],
    deepReads = [],
    mostImportantToday = []
  } = sections;

  return (
    <div className="personalized-view-container container" id="personalized-homepage-view">
      {/* Editorial Header Banner */}
      <section className="personalized-hero-banner editorial-card">
        <div className="personalized-banner-left">
          <div className="personalized-crest-badge">
            <Sparkles size={16} className="gold-text" />
            <span>INFOBULLETS CURATED INTELLIGENCE</span>
          </div>
          <h1 className="personalized-main-title">
            {isAuthenticated ? `Daily Briefing for ${user?.name || 'Reader'}` : 'Your Tailored Editorial Briefing'}
          </h1>
          <p className="personalized-subtitle">
            Synthesized across verified news feeds matching your editorial beats, regional focus, and research interests. Zero sponsored clutter.
          </p>
        </div>

        <div className="personalized-banner-actions">
          {isAuthenticated ? (
            <button
              type="button"
              className="btn-editorial-outline btn-tune-feed"
              onClick={onOpenPreferences}
              title="Adjust your topics and regional interests"
            >
              <Sliders size={16} className="gold-text" />
              <span>Customize Feed</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn-editorial-primary"
              onClick={() => onOpenAuth && onOpenAuth('login')}
            >
              <Sparkles size={16} />
              <span>Sign In to Personalize</span>
            </button>
          )}
        </div>
      </section>

      {/* SECTION 1: YOUR DAILY BRIEFING */}
      {dailyBriefing.length > 0 && (
        <section className="personalized-section briefing-section">
          <div className="section-header-row">
            <div className="section-title-box">
              <span className="section-number">01</span>
              <div>
                <h2 className="section-headline">Your Daily Briefing</h2>
                <p className="section-desc">The essential dispatches defining today's global and national agenda</p>
              </div>
            </div>
          </div>

          <div className="news-grid-container" id="briefing-grid">
            {dailyBriefing.map((art, idx) => (
              <NewsCard key={art.id || idx} article={art} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 2: FOR YOU */}
      {forYou.length > 0 && (
        <section className="personalized-section for-you-section">
          <div className="section-header-row">
            <div className="section-title-box">
              <span className="section-number">02</span>
              <div>
                <h2 className="section-headline">For You</h2>
                <p className="section-desc">Curated specifically to match your chosen topic beats</p>
              </div>
            </div>
          </div>

          <div className="news-grid-container" id="for-you-grid">
            {forYou.map((art, idx) => (
              <NewsCard key={art.id || idx} article={art} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 3: YOUR TOPICS */}
      {yourTopics.length > 0 && (
        <section className="personalized-section your-topics-section">
          <div className="section-header-row">
            <div className="section-title-box">
              <span className="section-number">03</span>
              <div>
                <h2 className="section-headline">Your Topics & Followed Beats</h2>
                <p className="section-desc">Focused dispatches from categories and keywords you follow</p>
              </div>
            </div>
          </div>

          <div className="news-grid-container" id="topics-grid">
            {yourTopics.map((art, idx) => (
              <NewsCard key={art.id || idx} article={art} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 4: REGIONAL PULSE */}
      {regionalPulse.length > 0 && (
        <section className="personalized-section regional-section">
          <div className="section-header-row">
            <div className="section-title-box">
              <span className="section-number">04</span>
              <div>
                <h2 className="section-headline">
                  <MapPin size={20} className="gold-text inline-icon" />
                  <span>Regional Pulse</span>
                </h2>
                <p className="section-desc">Dedicated dispatches from Chhattisgarh, Raipur, and regional governance</p>
              </div>
            </div>
          </div>

          <div className="news-grid-container" id="regional-grid">
            {regionalPulse.map((art, idx) => (
              <NewsCard key={art.id || idx} article={art} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 5: BREAKING DEVELOPMENTS */}
      {breakingDevelopments.length > 0 && (
        <section className="personalized-section breaking-section">
          <div className="section-header-row">
            <div className="section-title-box">
              <span className="section-number">05</span>
              <div>
                <h2 className="section-headline">
                  <Flame size={20} className="gold-text inline-icon" />
                  <span>Breaking Developments</span>
                </h2>
                <p className="section-desc">Fast-moving wire dispatches reported in recent hours</p>
              </div>
            </div>
          </div>

          <div className="news-grid-container" id="breaking-grid">
            {breakingDevelopments.map((art, idx) => (
              <NewsCard key={art.id || idx} article={art} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 6: DEEP READS */}
      {deepReads.length > 0 && (
        <section className="personalized-section deep-reads-section">
          <div className="section-header-row">
            <div className="section-title-box">
              <span className="section-number">06</span>
              <div>
                <h2 className="section-headline">
                  <BookOpen size={20} className="gold-text inline-icon" />
                  <span>Deep Reads & Investigation</span>
                </h2>
                <p className="section-desc">Comprehensive journalistic breakdowns with historical context and timelines</p>
              </div>
            </div>
          </div>

          <div className="news-grid-container" id="deep-reads-grid">
            {deepReads.map((art, idx) => (
              <NewsCard key={art.id || idx} article={art} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 7: MOST IMPORTANT TODAY */}
      {mostImportantToday.length > 0 && (
        <section className="personalized-section important-section">
          <div className="section-header-row">
            <div className="section-title-box">
              <span className="section-number">07</span>
              <div>
                <h2 className="section-headline">Most Important Today</h2>
                <p className="section-desc">Major verified developments from national and world wires</p>
              </div>
            </div>
          </div>

          <div className="news-grid-container" id="important-grid">
            {mostImportantToday.map((art, idx) => (
              <NewsCard key={art.id || idx} article={art} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default PersonalizedFeedView;

