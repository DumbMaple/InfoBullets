import React, { useState } from 'react';
import { 
  Sparkles, 
  Check, 
  ArrowRight, 
  X, 
  Globe, 
  Languages, 
  MapPin, 
  Sliders, 
  Compass, 
  ShieldCheck,
  CheckCircle2,
  VolumeX,
  Bell
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const AVAILABLE_TOPICS = [
  { id: 'india', label: 'India National' },
  { id: 'world', label: 'World Affairs' },
  { id: 'politics', label: 'Politics & Governance' },
  { id: 'business', label: 'Business & Economy' },
  { id: 'technology', label: 'Technology & Silicon' },
  { id: 'ai', label: 'Artificial Intelligence' },
  { id: 'science', label: 'Science & Research' },
  { id: 'space', label: 'Space & Astronomy' },
  { id: 'education', label: 'Education & Academics' },
  { id: 'environment', label: 'Climate & Environment' },
  { id: 'health', label: 'Health & Medicine' },
  { id: 'sports', label: 'Sports & Athletics' },
  { id: 'culture', label: 'Culture & Heritage' },
  { id: 'entertainment', label: 'Entertainment & Cinema' },
  { id: 'chhattisgarh', label: 'Chhattisgarh' },
  { id: 'raipur', label: 'Raipur Civic' }
];

const REGIONAL_CHOICES = [
  { id: 'national', label: 'National (All India)', desc: 'Pan-India coverage' },
  { id: 'chhattisgarh', label: 'Chhattisgarh', desc: 'State affairs & culture' },
  { id: 'raipur', label: 'Raipur & Durg', desc: 'Local capital & urban dispatches' },
  { id: 'delhi', label: 'Delhi NCR', desc: 'Central governance & diplomacy' },
  { id: 'mumbai', label: 'Mumbai & Western', desc: 'Financial capital beats' },
  { id: 'global', label: 'Global International', desc: 'Foreign diplomacy & markets' }
];

export const PersonalizedOnboardingModal = ({ isOpen, onClose, onComplete }) => {
  const { user, updateUserPreferences } = useAuth();

  const [step, setStep] = useState(1);
  const [selectedTopics, setSelectedTopics] = useState(
    user?.preferences?.topicsOfInterest || ['india', 'technology', 'business', 'science']
  );
  const [selectedLanguage, setSelectedLanguage] = useState(
    user?.preferences?.preferredLanguage || 'both'
  );
  const [selectedRegions, setSelectedRegions] = useState(
    user?.preferences?.preferredRegions || ['national', 'chhattisgarh']
  );
  const [mutedTopics, setMutedTopics] = useState(
    user?.preferences?.mutedTopics || []
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const toggleTopic = (id) => {
    setSelectedTopics((prev) => 
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const toggleRegion = (id) => {
    setSelectedRegions((prev) =>
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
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
        preferredLanguage: selectedLanguage,
        preferredRegions: selectedRegions,
        followedTopics: selectedTopics.slice(0, 5),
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
      // Close anyway so user is not trapped
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="onboarding-modal-overlay">
      <div 
        className="onboarding-modal-card editorial-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        {/* Top Header */}
        <div className="onboarding-header">
          <div className="onboarding-brand-pill">
            <Sparkles size={14} className="gold-text" />
            <span>INFOBULLETS PERSONALIZATION</span>
          </div>
          <button 
            type="button" 
            className="onboarding-close-btn" 
            onClick={() => handleSavePreferences(true)}
            aria-label="Skip onboarding"
            title="Skip for now"
          >
            <X size={18} />
          </button>
        </div>

        {/* Step Progression Indicators */}
        <div className="onboarding-steps-track">
          <div className={`step-pill ${step >= 1 ? 'active' : ''}`}>1. Topics of Interest</div>
          <div className={`step-pill ${step >= 2 ? 'active' : ''}`}>2. Language & Regions</div>
          <div className={`step-pill ${step >= 3 ? 'active' : ''}`}>3. Content Tuning</div>
        </div>

        <div className="onboarding-body">
          {/* STEP 1: Topics of Interest */}
          {step === 1 && (
            <div className="onboarding-step-view">
              <h2 className="onboarding-title" id="onboarding-title">
                What beats matter to you?
              </h2>
              <p className="onboarding-desc">
                Select your core editorial interests to shape your Daily Briefing and personalized wire feed.
              </p>

              <div className="onboarding-tags-grid">
                {AVAILABLE_TOPICS.map((topic) => {
                  const isSelected = selectedTopics.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      className={`topic-select-chip ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleTopic(topic.id)}
                    >
                      {isSelected ? <Check size={14} className="gold-text" /> : null}
                      <span>{topic.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: Language & Regional Coverage */}
          {step === 2 && (
            <div className="onboarding-step-view">
              <h2 className="onboarding-title">
                Languages & Regional Pulse
              </h2>
              <p className="onboarding-desc">
                Choose how and where you want your news curated.
              </p>

              <div className="onboarding-subgroup">
                <span className="subgroup-title">
                  <Languages size={15} className="gold-text" />
                  <span>Preferred Language</span>
                </span>
                <div className="language-selector-row">
                  {[
                    { id: 'en', label: 'English' },
                    { id: 'hi', label: 'Hindi (हिंदी)' },
                    { id: 'both', label: 'Both / Bilingual' }
                  ].map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      className={`lang-choice-card ${selectedLanguage === lang.id ? 'selected' : ''}`}
                      onClick={() => setSelectedLanguage(lang.id)}
                    >
                      <span className="lang-label">{lang.label}</span>
                      {selectedLanguage === lang.id && <CheckCircle2 size={16} className="gold-text" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="onboarding-subgroup">
                <span className="subgroup-title">
                  <MapPin size={15} className="gold-text" />
                  <span>Regional Focus</span>
                </span>
                <div className="regions-grid">
                  {REGIONAL_CHOICES.map((region) => {
                    const isSelected = selectedRegions.includes(region.id);
                    return (
                      <button
                        key={region.id}
                        type="button"
                        className={`region-choice-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleRegion(region.id)}
                      >
                        <div className="region-text">
                          <span className="region-name">{region.label}</span>
                          <span className="region-desc">{region.desc}</span>
                        </div>
                        {isSelected && <Check size={16} className="gold-text" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Mute and Fine-tuning */}
          {step === 3 && (
            <div className="onboarding-step-view">
              <h2 className="onboarding-title">
                Fine-tune your wire
              </h2>
              <p className="onboarding-desc">
                Select topics you wish to see less frequently. You can adjust this anytime in Settings.
              </p>

              <div className="mute-tags-section">
                <span className="subgroup-title">
                  <VolumeX size={15} className="gold-text" />
                  <span>Reduce frequency of:</span>
                </span>
                <div className="onboarding-tags-grid">
                  {[
                    { id: 'celebrities', label: 'Celebrity Gossip' },
                    { id: 'pop_culture', label: 'Pop Culture Viral' },
                    { id: 'gaming', label: 'Gaming News' },
                    { id: 'sports', label: 'Sports Coverage' },
                    { id: 'kpop', label: 'K-pop & Fandoms' }
                  ].map((item) => {
                    const isMuted = mutedTopics.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`mute-select-chip ${isMuted ? 'muted' : ''}`}
                        onClick={() => toggleMuted(item.id)}
                      >
                        {isMuted && <VolumeX size={14} className="red-text" />}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="onboarding-footer">
          <button
            type="button"
            className="btn-onboarding-skip"
            onClick={() => handleSavePreferences(true)}
            disabled={isSubmitting}
          >
            Skip for now
          </button>

          <div className="onboarding-action-buttons">
            {step > 1 && (
              <button
                type="button"
                className="btn-onboarding-back"
                onClick={() => setStep((s) => s - 1)}
                disabled={isSubmitting}
              >
                Back
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                className="btn-onboarding-next"
                onClick={() => setStep((s) => s + 1)}
              >
                <span>Continue</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="btn-onboarding-primary"
                onClick={() => handleSavePreferences(false)}
                disabled={isSubmitting}
              >
                <Sparkles size={16} className="gold-text" />
                <span>{isSubmitting ? 'Personalizing...' : 'Save & Open My Feed'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalizedOnboardingModal;
