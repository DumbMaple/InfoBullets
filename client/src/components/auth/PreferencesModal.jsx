import React, { useState } from 'react';
import { X, Sliders, Check, Sparkles, BookOpen, Layers } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNews } from '../../context/NewsContext';

export const PreferencesModal = ({ isOpen, onClose }) => {
  const { user, updatePreferences } = useAuth();
  const { categories } = useNews();

  const [selectedCategories, setSelectedCategories] = useState(
    user?.preferences?.categories || ['all', 'ai', 'technology', 'science']
  );
  const [readingMode, setReadingMode] = useState(
    user?.preferences?.readingMode || 'comfortable'
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const toggleCategory = (catId) => {
    setSelectedCategories((prev) => {
      if (prev.includes(catId)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((id) => id !== catId);
      } else {
        return [...prev, catId];
      }
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await updatePreferences({
        categories: selectedCategories,
        readingMode
      });
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        onClose();
      }, 1000);
    } catch (err) {
      console.error('Failed to update preferences:', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div
        className="auth-modal preferences-modal glass-panel"
        id="topic-preferences-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="auth-modal-header">
          <div className="auth-brand-badge">
            <Sliders size={18} className="sparkle-icon" />
            <span className="auth-brand-title">Topic Preferences & Feeds</span>
          </div>
          <button className="auth-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="pref-intro-text">
          Select the coverage categories you care about most to tailor your personal newsfeed.
        </div>

        {/* Categories Grid */}
        <div className="pref-topics-list">
          {categories.map((cat) => {
            const isSelected = selectedCategories.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                className={`pref-topic-card ${isSelected ? 'selected' : ''}`}
                onClick={() => toggleCategory(cat.id)}
              >
                <div className="pref-card-checkbox">
                  {isSelected && <Check size={14} />}
                </div>
                <div className="pref-card-info">
                  <span className="pref-card-label">{cat.label}</span>
                  {cat.description && (
                    <span className="pref-card-desc">{cat.description}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Reading Mode Choice */}
        <div className="pref-mode-section">
          <label className="pref-section-label">Default Density</label>
          <div className="pref-mode-options">
            <button
              type="button"
              className={`mode-btn ${readingMode === 'comfortable' ? 'active' : ''}`}
              onClick={() => setReadingMode('comfortable')}
            >
              <BookOpen size={15} />
              <span>Comfortable (Editorial)</span>
            </button>
            <button
              type="button"
              className={`mode-btn ${readingMode === 'compact' ? 'active' : ''}`}
              onClick={() => setReadingMode('compact')}
            >
              <Layers size={15} />
              <span>Compact (Fast Scan)</span>
            </button>
          </div>
        </div>

        {/* Action Button */}
        <div className="pref-footer">
          <button
            className="btn-auth-submit"
            id="pref-save-btn"
            onClick={handleSave}
            disabled={isSaving}
          >
            {saveSuccess ? (
              <>
                <Check size={16} />
                <span>Preferences Saved!</span>
              </>
            ) : (
              <span>{isSaving ? 'Saving...' : 'Save Preferences'}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
