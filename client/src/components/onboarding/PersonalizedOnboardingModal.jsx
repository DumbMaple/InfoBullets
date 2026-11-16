import React, { useState } from 'react';
import { 
  Sparkles, 
  Check, 
  ArrowRight, 
  ArrowLeft,
  X, 
  Globe, 
  Languages, 
  MapPin, 
  Sliders, 
  Compass, 
  ShieldCheck,
  CheckCircle2,
  VolumeX,
  Bell,
  Cpu,
  TrendingUp,
  Landmark,
  Atom,
  GraduationCap,
  Leaf,
  HeartPulse,
  Trophy,
  Palette,
  Film,
  Building2,
  BookOpen,
  Eye,
  CheckCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

// 12 Visual Topic Cards with Rich Editorial Attributes & Gradients
const VISUAL_TOPICS = [
  {
    id: 'technology',
    title: 'Technology & Silicon',
    tagline: 'AI models, semiconductors, cybersecurity & platforms',
    icon: Cpu,
    accent: '#3B82F6',
    gradient: 'linear-gradient(135deg, rgba(30, 58, 138, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  },
  {
    id: 'business',
    title: 'Business & Markets',
    tagline: 'Global finance, startups, macroeconomics & venture capital',
    icon: TrendingUp,
    accent: '#10B981',
    gradient: 'linear-gradient(135deg, rgba(6, 78, 59, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  },
  {
    id: 'politics',
    title: 'Politics & Policy',
    tagline: 'Legislative analysis, election cycles & national governance',
    icon: Landmark,
    accent: '#F59E0B',
    gradient: 'linear-gradient(135deg, rgba(120, 53, 15, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  },
  {
    id: 'science',
    title: 'Science & Cosmos',
    tagline: 'Astrophysics, ISRO missions, quantum physics & biotech',
    icon: Atom,
    accent: '#8B5CF6',
    gradient: 'linear-gradient(135deg, rgba(76, 29, 149, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  },
  {
    id: 'india',
    title: 'India National',
    tagline: 'Domestic policy, infrastructure, Supreme Court & civic affairs',
    icon: ShieldCheck,
    accent: '#D4AF37',
    gradient: 'linear-gradient(135deg, rgba(113, 85, 10, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  },
  {
    id: 'world',
    title: 'World Affairs',
    tagline: 'Geopolitics, diplomatic treaties, global conflict & summitry',
    icon: Globe,
    accent: '#06B6D4',
    gradient: 'linear-gradient(135deg, rgba(22, 78, 99, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  },
  {
    id: 'education',
    title: 'Education & Careers',
    tagline: 'Universities, research grants, curriculum policy & examinations',
    icon: GraduationCap,
    accent: '#EC4899',
    gradient: 'linear-gradient(135deg, rgba(131, 24, 67, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  },
  {
    id: 'environment',
    title: 'Climate & Ecology',
    tagline: 'Renewable energy, carbon policies, biodiversity & climate data',
    icon: Leaf,
    accent: '#84CC16',
    gradient: 'linear-gradient(135deg, rgba(54, 83, 20, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  },
  {
    id: 'health',
    title: 'Health & Medicine',
    tagline: 'Clinical trials, public health, neurobiology & medical science',
    icon: HeartPulse,
    accent: '#EF4444',
    gradient: 'linear-gradient(135deg, rgba(127, 29, 29, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  },
  {
    id: 'sports',
    title: 'Sports & Athletics',
    tagline: 'Cricket test series, football leagues, athletics & grand slams',
    icon: Trophy,
    accent: '#F97316',
    gradient: 'linear-gradient(135deg, rgba(124, 45, 18, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  },
  {
    id: 'culture',
    title: 'Culture & Heritage',
    tagline: 'Art history, architectural conservation, literature & philosophy',
    icon: Palette,
    accent: '#A855F7',
    gradient: 'linear-gradient(135deg, rgba(88, 28, 135, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  },
  {
    id: 'entertainment',
    title: 'Entertainment & Cinema',
    tagline: 'International festivals, auteur cinema, series & digital culture',
    icon: Film,
    accent: '#EAB308',
    gradient: 'linear-gradient(135deg, rgba(113, 63, 18, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)'
  }
];

// Rich Language Tiles
const VISUAL_LANGUAGES = [
  { id: 'en', name: 'English', script: 'English', desc: 'Comprehensive global & national wire coverage', badge: 'Widest Coverage' },
  { id: 'hi', name: 'Hindi', script: 'हिन्दी', desc: 'Rashtriya evam kshetriya samachar (National & Regional)', badge: 'Full Support' },
  { id: 'hinglish', name: 'Hinglish', script: 'हिंग्लिश', desc: 'Conversational code-switched blend for casual reading', badge: 'AI Native' },
  { id: 'bn', name: 'Bengali', script: 'বাংলা', desc: 'Regional eastern dispatches & literary journals', badge: 'Regional' },
  { id: 'ta', name: 'Tamil', script: 'தமிழ்', desc: 'Southern governance, tech hubs & cultural dispatches', badge: 'Regional' },
  { id: 'te', name: 'Telugu', script: 'తెలుగు', desc: 'Andhra & Telangana administration & technology beats', badge: 'Regional' }
];

// Visual Regional Focus Tiles
const VISUAL_REGIONS = [
  { id: 'national', name: 'All India (National)', desc: 'Central governance, Union Parliament & cross-state trends', badge: 'English + Hindi' },
  { id: 'chhattisgarh', name: 'Chhattisgarh State', desc: 'State Assembly, tribal development, mining & culture', badge: 'Bilingual Coverage' },
  { id: 'raipur', name: 'Raipur & Durg Urban', desc: 'Capital administration, urban municipal affairs & business', badge: 'Local Civic Beat' },
  { id: 'delhi', name: 'Delhi NCR', desc: 'Capital diplomatic hub, central ministries & civic policies', badge: 'English + Hindi' },
  { id: 'mumbai', name: 'Mumbai Financial Hub', desc: 'Dalal Street, Reserve Bank, capital markets & western trade', badge: 'Financial Core' },
  { id: 'global', name: 'Global International', desc: 'Washington, Brussels, Indo-Pacific diplomacy & multilateral bodies', badge: 'Global Wire' }
];

// Content Types Preferences
const CONTENT_PREFERENCES = [
  { id: 'breaking', label: 'Breaking Wire Flashes', desc: 'Immediate verified developments' },
  { id: 'investigative', label: 'Deep Investigations', desc: 'Comprehensive multi-page breakdowns' },
  { id: 'briefings', label: 'Daily Executive Briefs', desc: 'Curated 3-minute morning digest' },
  { id: 'perspectives', label: 'Multi-Source Comparisons', desc: 'Contrasting angles across wire publishers' }
];

export const PersonalizedOnboardingModal = ({ isOpen, onClose, onComplete }) => {
  const { user, updateUserPreferences } = useAuth();

  const [step, setStep] = useState(1);
  const [selectedTopics, setSelectedTopics] = useState(
    user?.preferences?.topicsOfInterest || ['technology', 'business', 'india', 'science']
  );
  const [selectedLanguages, setSelectedLanguages] = useState(
    Array.isArray(user?.preferences?.preferredLanguages) 
      ? user?.preferences?.preferredLanguages 
      : ['en', 'hi', 'hinglish']
  );
  const [selectedRegions, setSelectedRegions] = useState(
    user?.preferences?.preferredRegions || ['national', 'chhattisgarh']
  );
  const [selectedContentTypes, setSelectedContentTypes] = useState(
    user?.preferences?.contentTypes || ['breaking', 'investigative', 'briefings']
  );
  const [mutedTopics, setMutedTopics] = useState(
    user?.preferences?.mutedTopics || []
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const toggleTopic = (id) => {
    setSelectedTopics((prev) => 
      prev.includes(id) 
        ? (prev.length > 1 ? prev.filter(t => t !== id) : prev) 
        : [...prev, id]
    );
  };

  const toggleLanguage = (id) => {
    setSelectedLanguages((prev) => 
      prev.includes(id) 
        ? (prev.length > 1 ? prev.filter(l => l !== id) : prev) 
        : [...prev, id]
    );
  };

  const toggleRegion = (id) => {
    setSelectedRegions((prev) => 
      prev.includes(id) 
        ? (prev.length > 1 ? prev.filter(r => r !== id) : prev) 
        : [...prev, id]
    );
  };

  const toggleContentType = (id) => {
    setSelectedContentTypes((prev) => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const toggleMuted = (id) => {
    setMutedTopics((prev) => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  const handleSavePreferences = async (skip = false) => {
    setIsSubmitting(true);
    try {
      const payload = skip ? {
        onboardingCompleted: true
      } : {
        onboardingCompleted: true,
        topicsOfInterest: selectedTopics,
        preferredCategories: selectedTopics,
        preferredLanguages: selectedLanguages,
        preferredLanguage: selectedLanguages.includes('hi') && selectedLanguages.includes('en') ? 'both' : (selectedLanguages[0] || 'both'),
        preferredRegions: selectedRegions,
        contentTypes: selectedContentTypes,
        followedTopics: selectedTopics.slice(0, 6),
        mutedTopics: mutedTopics
      };

      const res = await api.put('/auth/preferences', payload);
      if (res.success) {
        if (updateUserPreferences) {
          updateUserPreferences(res.preferences || payload);
        }
        if (onComplete) {
          onComplete(res.preferences || payload);
        }
      }
      onClose();
    } catch (err) {
      console.error('Failed to save onboarding preferences:', err);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalSteps = 5;

  return (
    <div className="onboarding-modal-overlay">
      <div 
        className="onboarding-modal-card modern-2026-shell editorial-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        {/* Top Header Bar */}
        <header className="onboarding-modern-header">
          <div className="onboarding-brand-pill">
            <span className="onboarding-monogram">IB</span>
            <div>
              <span className="onboarding-header-title">INFOBULLETS INTELLIGENCE</span>
              <span className="onboarding-step-counter">
                STAGE {step} OF {totalSteps} &bull; {step === 1 ? 'EDITORIAL BEATS' : step === 2 ? 'LANGUAGES' : step === 3 ? 'REGIONAL FOCUS' : step === 4 ? 'FINE-TUNING' : 'FEED PREVIEW'}
              </span>
            </div>
          </div>

          <button 
            type="button" 
            className="onboarding-skip-btn" 
            onClick={() => handleSavePreferences(true)}
            title="Skip and use editorial defaults"
          >
            <span>Skip setup</span>
            <X size={15} />
          </button>
        </header>

        {/* Animated Gold Progress Track */}
        <div className="onboarding-progress-track" aria-hidden="true">
          <div 
            className="onboarding-progress-fill" 
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>

        {/* Dynamic Multi-Step Body */}
        <div className="onboarding-scroll-body">
          {/* STEP 1: VISUAL TOPIC CARDS */}
          {step === 1 && (
            <div className="onboarding-step-pane">
              <div className="step-intro-block">
                <span className="step-kicker">CURATE YOUR WIRE</span>
                <h2 className="step-headline" id="onboarding-title">
                  What beats define your worldview?
                </h2>
                <p className="step-lead">
                  Select the core domains you follow. Your Daily Briefing, Deep Reads, and AI Assistant will prioritize verified coverage matching these subjects.
                </p>
                <div className="step-counter-pill">
                  <Sparkles size={14} className="gold-text" />
                  <span>{selectedTopics.length} beats selected (choose at least 1)</span>
                </div>
              </div>

              <div className="onboarding-visual-topics-grid">
                {VISUAL_TOPICS.map((topic) => {
                  const isSelected = selectedTopics.includes(topic.id);
                  const Icon = topic.icon;
                  return (
                    <div
                      key={topic.id}
                      role="button"
                      tabIndex={0}
                      className={`topic-visual-card ${isSelected ? 'selected' : ''}`}
                      style={{ background: topic.gradient }}
                      onClick={() => toggleTopic(topic.id)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleTopic(topic.id); }}
                    >
                      <div className="topic-card-indicator">
                        {isSelected ? (
                          <div className="topic-check-circle active">
                            <Check size={14} />
                          </div>
                        ) : (
                          <div className="topic-check-circle" />
                        )}
                      </div>

                      <div className="topic-card-icon-box" style={{ color: topic.accent }}>
                        <Icon size={24} />
                      </div>

                      <div className="topic-card-info">
                        <h3 className="topic-card-title">{topic.title}</h3>
                        <p className="topic-card-tagline">{topic.tagline}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: BEAUTIFUL LANGUAGE TILES */}
          {step === 2 && (
            <div className="onboarding-step-pane">
              <div className="step-intro-block">
                <span className="step-kicker">MULTILINGUAL EXPERIENCE</span>
                <h2 className="step-headline">
                  Choose your reading & conversational languages
                </h2>
                <p className="step-lead">
                  InfoBullets delivers dispatches in multiple languages. Our AI Intelligence Companion seamlessly understands and replies in English, Hindi, and natural Hinglish.
                </p>
                <div className="step-counter-pill">
                  <Languages size={14} className="gold-text" />
                  <span>{selectedLanguages.length} languages enabled</span>
                </div>
              </div>

              <div className="onboarding-languages-grid">
                {VISUAL_LANGUAGES.map((lang) => {
                  const isSelected = selectedLanguages.includes(lang.id);
                  return (
                    <div
                      key={lang.id}
                      role="button"
                      tabIndex={0}
                      className={`language-visual-tile ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleLanguage(lang.id)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleLanguage(lang.id); }}
                    >
                      <div className="lang-tile-header">
                        <span className="lang-script-glance">{lang.script}</span>
                        <span className="lang-badge-pill">{lang.badge}</span>
                      </div>

                      <div className="lang-tile-body">
                        <div className="lang-title-row">
                          <h3 className="lang-name">{lang.name}</h3>
                          {isSelected && <CheckCircle2 size={18} className="gold-text" />}
                        </div>
                        <p className="lang-desc">{lang.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="language-availability-note">
                <Globe size={15} className="gold-text flex-shrink-0" />
                <span>
                  <strong>Editorial Note:</strong> Content availability and regional wire depth vary by source publisher. InfoBullets Intelligence can translate or synthesize dispatches across all selected languages anytime.
                </span>
              </div>
            </div>
          )}

          {/* STEP 3: REGIONAL PULSE CARDS */}
          {step === 3 && (
            <div className="onboarding-step-pane">
              <div className="step-intro-block">
                <span className="step-kicker">GEOGRAPHIC GROUNDING</span>
                <h2 className="step-headline">
                  Select your regional pulse
                </h2>
                <p className="step-lead">
                  Connect to verified civic, state, and metropolitan dispatches. Available in both English and Hindi reporting.
                </p>
                <div className="step-counter-pill">
                  <MapPin size={14} className="gold-text" />
                  <span>{selectedRegions.length} regions tracked</span>
                </div>
              </div>

              <div className="onboarding-regions-grid">
                {VISUAL_REGIONS.map((region) => {
                  const isSelected = selectedRegions.includes(region.id);
                  return (
                    <div
                      key={region.id}
                      role="button"
                      tabIndex={0}
                      className={`region-visual-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleRegion(region.id)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleRegion(region.id); }}
                    >
                      <div className="region-card-top">
                        <span className="region-pill-tag">{region.badge}</span>
                        {isSelected && <Check size={16} className="gold-text" />}
                      </div>
                      <h3 className="region-card-name">{region.name}</h3>
                      <p className="region-card-desc">{region.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: FINE-TUNING & MUTING */}
          {step === 4 && (
            <div className="onboarding-step-pane">
              <div className="step-intro-block">
                <span className="step-kicker">EDITORIAL CALIBRATION</span>
                <h2 className="step-headline">
                  Fine-tune your reading formats
                </h2>
                <p className="step-lead">
                  Tell us what styles of coverage you value, and what you wish to filter out.
                </p>
              </div>

              <div className="tuning-section-group">
                <h3 className="tuning-group-title">
                  <Sliders size={16} className="gold-text" />
                  <span>Preferred Content Formats</span>
                </h3>
                <div className="content-types-grid">
                  {CONTENT_PREFERENCES.map((ct) => {
                    const isSelected = selectedContentTypes.includes(ct.id);
                    return (
                      <div
                        key={ct.id}
                        role="button"
                        tabIndex={0}
                        className={`content-type-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleContentType(ct.id)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleContentType(ct.id); }}
                      >
                        <div className="content-type-row">
                          <span className="content-type-label">{ct.label}</span>
                          {isSelected ? <Check size={15} className="gold-text" /> : null}
                        </div>
                        <p className="content-type-desc">{ct.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="tuning-section-group">
                <h3 className="tuning-group-title">
                  <VolumeX size={16} className="gold-text" />
                  <span>Reduce Frequency Of:</span>
                </h3>
                <div className="mute-pills-row">
                  {[
                    { id: 'celebrities', label: 'Celebrity Gossip & Paparazzi' },
                    { id: 'clickbait', label: 'Sensational Clickbait' },
                    { id: 'polemics', label: 'Partisan TV Debates' },
                    { id: 'viral', label: 'Viral Internet Memes' },
                    { id: 'horoscopes', label: 'Astrology & Horoscopes' }
                  ].map((item) => {
                    const isMuted = mutedTopics.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`mute-toggle-chip ${isMuted ? 'muted' : ''}`}
                        onClick={() => toggleMuted(item.id)}
                      >
                        {isMuted ? <VolumeX size={14} className="muted-icon" /> : null}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: FINAL PREVIEW OF PERSONALIZED FEED */}
          {step === 5 && (
            <div className="onboarding-step-pane">
              <div className="step-intro-block">
                <span className="step-kicker">SYNTHESIS COMPLETE</span>
                <h2 className="step-headline">
                  Here is your custom InfoBullets wire preview
                </h2>
                <p className="step-lead">
                  Based on your selections, here is how your curated stream and Daily Briefing will look.
                </p>
              </div>

              <div className="onboarding-preview-summary-card">
                <div className="preview-summary-item">
                  <span className="summary-label">ACTIVE BEATS</span>
                  <span className="summary-value">{selectedTopics.map(t => t.toUpperCase()).join(' &bull; ')}</span>
                </div>
                <div className="preview-summary-item">
                  <span className="summary-label">LANGUAGES</span>
                  <span className="summary-value">{selectedLanguages.map(l => l.toUpperCase()).join(', ')}</span>
                </div>
                <div className="preview-summary-item">
                  <span className="summary-label">REGIONAL PULSE</span>
                  <span className="summary-value">{selectedRegions.join(', ')}</span>
                </div>
              </div>

              <div className="preview-cards-stream">
                <div className="preview-feed-card">
                  <div className="preview-card-badge-row">
                    <span className="preview-badge gold">DAILY BRIEFING &bull; 01</span>
                    <span className="preview-source">The Hindu &bull; 2h ago</span>
                  </div>
                  <h4 className="preview-card-title">
                    National High-Tech Infrastructure & Domestic Semiconductor Corridor Approved
                  </h4>
                  <p className="preview-card-snippet">
                    Central governance desks have cleared new capital allocations targeting advanced manufacturing across {selectedRegions.includes('chhattisgarh') ? 'Central India and Chhattisgarh corridors' : 'regional technological hubs'}.
                  </p>
                </div>

                <div className="preview-feed-card">
                  <div className="preview-card-badge-row">
                    <span className="preview-badge">FOR YOU &bull; {selectedTopics[0]?.toUpperCase() || 'TECHNOLOGY'}</span>
                    <span className="preview-source">Reuters Wire &bull; 3h ago</span>
                  </div>
                  <h4 className="preview-card-title">
                    Frontier Multimodal AI Research Benchmarks Published with Verified Code Repositories
                  </h4>
                  <p className="preview-card-snippet">
                    Independent scientific scrutiny reveals substantial efficiency gains in low-latency reasoning engines without commercial paywalls.
                  </p>
                </div>

                {selectedRegions.includes('chhattisgarh') && (
                  <div className="preview-feed-card regional">
                    <div className="preview-card-badge-row">
                      <span className="preview-badge regional">REGIONAL PULSE &bull; RAIPUR</span>
                      <span className="preview-source">State Press &bull; 4h ago</span>
                    </div>
                    <h4 className="preview-card-title">
                      Raipur Urban Municipal Council Expedites Clean Renewable Energy Grid Expansion
                    </h4>
                    <p className="preview-card-snippet">
                      Civic authorities initiate modern rooftop solar incentives and smart metering throughout the capital district.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Control Bar */}
        <footer className="onboarding-modern-footer">
          {step > 1 ? (
            <button
              type="button"
              className="onboarding-back-btn"
              onClick={() => setStep((s) => s - 1)}
              disabled={isSubmitting}
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          <div className="onboarding-nav-right">
            {step < totalSteps ? (
              <button
                type="button"
                className="onboarding-continue-btn"
                onClick={() => setStep((s) => s + 1)}
              >
                <span>Continue</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="onboarding-finish-btn"
                onClick={() => handleSavePreferences(false)}
                disabled={isSubmitting}
              >
                <CheckCheck size={18} className="gold-text" />
                <span>{isSubmitting ? 'Personalizing Wire...' : 'Finish & Open My Wire'}</span>
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
};

export default PersonalizedOnboardingModal;
