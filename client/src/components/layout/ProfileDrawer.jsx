import React, { useEffect, useState } from 'react';
import { 
  X, 
  Home, 
  Newspaper, 
  Bookmark, 
  History, 
  Sliders, 
  Bell, 
  Volume2, 
  Settings, 
  User, 
  LogOut, 
  LogIn, 
  ChevronRight, 
  Clock, 
  Sparkles,
  ShieldCheck,
  Feather,
  Palette
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNews } from '../../context/NewsContext';

export const ProfileDrawer = ({ 
  isOpen, 
  onClose, 
  onNavigateHome, 
  onNavigateSaved, 
  onOpenSettings
}) => {
  const { user, isAuthenticated, logout, openAuthModal } = useAuth();
  const { savedArticles, setActiveCategory } = useNews();
  const [activePlaceholderModal, setActivePlaceholderModal] = useState(null); // 'history' | 'readAloud' | null

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (activePlaceholderModal) {
          setActivePlaceholderModal(null);
        } else if (isOpen) {
          onClose();
        }
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activePlaceholderModal, onClose]);

  if (!isOpen) return null;

  const handleHomeClick = () => {
    onNavigateHome();
    onClose();
  };

  const handleAllStoriesClick = () => {
    setActiveCategory('all');
    onNavigateHome();
    onClose();
  };

  const handleSavedClick = () => {
    onNavigateSaved();
    onClose();
  };

  const handleSettingsClick = (tab = 'general') => {
    onClose();
    if (onOpenSettings) {
      onOpenSettings(tab);
    }
  };

  const handleAuthAction = () => {
    onClose();
    if (isAuthenticated) {
      logout();
    } else {
      openAuthModal('login');
    }
  };

  return (
    <div 
      className="profile-drawer-backdrop" 
      onClick={onClose}
      aria-modal="true"
      role="dialog"
      aria-label="Editorial Navigation Menu"
    >
      <div 
        className="profile-drawer-panel editorial-card" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Header Strip with Editorial Brand */}
        <div className="drawer-header-strip">
          <div className="drawer-header-brand">
            <span className="drawer-brand-monogram">IB</span>
            <div className="drawer-brand-text">
              <span className="drawer-brand-title">
                Info<span className="gold-text">Bullets</span>
              </span>
              <span className="drawer-brand-subtitle">Editorial Dispatch</span>
            </div>
          </div>
          <button 
            type="button" 
            className="drawer-close-icon-btn" 
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        {/* 2. Clean, Spacious Reader Profile Section */}
        <div className="drawer-profile-section">
          <div className="drawer-profile-card">
            <div className="drawer-avatar-circle">
              {isAuthenticated ? (
                user?.name?.charAt(0)?.toUpperCase() || 'U'
              ) : (
                <User size={20} />
              )}
            </div>

            <div className="drawer-profile-details">
              <div className="drawer-profile-title-row">
                <h3 className="drawer-profile-name">
                  {isAuthenticated ? user?.name : 'Guest Reader'}
                </h3>
                <span className={`drawer-status-pill ${isAuthenticated ? 'member' : 'guest'}`}>
                  {isAuthenticated ? 'Member' : 'Reader Pass'}
                </span>
              </div>
              <p className="drawer-profile-subtext">
                {isAuthenticated 
                  ? user?.email 
                  : 'Sign in to sync saved articles & community votes.'}
              </p>
            </div>
          </div>

          {!isAuthenticated && (
            <button
              type="button"
              className="drawer-btn-signin"
              onClick={handleAuthAction}
            >
              <LogIn size={15} />
              <span>Sign In / Create Account</span>
            </button>
          )}
        </div>

        {/* 3. Navigation Menu Sections */}
        <div className="drawer-nav-scroll-area">
          {/* SECTION A: NAVIGATION */}
          <div className="drawer-nav-group">
            <div className="drawer-nav-header-row">
              <span className="drawer-nav-section-title">Navigation</span>
            </div>

            {/* Home */}
            <button 
              type="button" 
              className="drawer-nav-item" 
              onClick={handleHomeClick}
            >
              <div className="drawer-nav-icon-box">
                <Home size={18} />
              </div>
              <span className="drawer-nav-text">Home</span>
              <ChevronRight size={15} className="drawer-nav-arrow" />
            </button>

            {/* All Stories */}
            <button 
              type="button" 
              className="drawer-nav-item" 
              onClick={handleAllStoriesClick}
            >
              <div className="drawer-nav-icon-box">
                <Newspaper size={18} />
              </div>
              <span className="drawer-nav-text">All Stories</span>
              <span className="drawer-badge-pill">Global Feed</span>
            </button>

            {/* Saved Stories */}
            <button 
              type="button" 
              className="drawer-nav-item" 
              onClick={handleSavedClick}
            >
              <div className="drawer-nav-icon-box">
                <Bookmark size={18} />
              </div>
              <span className="drawer-nav-text">Saved Stories</span>
              {savedArticles.length > 0 && (
                <span className="drawer-counter-badge">{savedArticles.length}</span>
              )}
            </button>
          </div>

          <div className="drawer-section-separator" />

          {/* SECTION B: PREFERENCES */}
          <div className="drawer-nav-group">
            <div className="drawer-nav-header-row">
              <span className="drawer-nav-section-title">Preferences</span>
            </div>

            {/* Reading History */}
            <button 
              type="button" 
              className="drawer-nav-item" 
              onClick={() => setActivePlaceholderModal('history')}
            >
              <div className="drawer-nav-icon-box">
                <History size={18} />
              </div>
              <span className="drawer-nav-text">Reading History</span>
              <ChevronRight size={15} className="drawer-nav-arrow" />
            </button>

            {/* Theme & Appearance */}
            <button 
              type="button" 
              className="drawer-nav-item" 
              onClick={() => handleSettingsClick('appearance')}
            >
              <div className="drawer-nav-icon-box">
                <Palette size={18} />
              </div>
              <span className="drawer-nav-text">Theme & Appearance</span>
              <ChevronRight size={15} className="drawer-nav-arrow" />
            </button>

            {/* Topic Preferences */}
            <button 
              type="button" 
              className="drawer-nav-item" 
              onClick={() => handleSettingsClick('general')}
            >
              <div className="drawer-nav-icon-box">
                <Sliders size={18} />
              </div>
              <span className="drawer-nav-text">Topic Preferences</span>
              <ChevronRight size={15} className="drawer-nav-arrow" />
            </button>

            {/* Notifications & Alerts */}
            <button 
              type="button" 
              className="drawer-nav-item" 
              onClick={() => handleSettingsClick('notifications')}
            >
              <div className="drawer-nav-icon-box">
                <Bell size={18} />
              </div>
              <span className="drawer-nav-text">Notifications & Alerts</span>
              <ChevronRight size={15} className="drawer-nav-arrow" />
            </button>

            {/* Read Aloud */}
            <button 
              type="button" 
              className="drawer-nav-item" 
              onClick={() => setActivePlaceholderModal('readAloud')}
            >
              <div className="drawer-nav-icon-box">
                <Volume2 size={18} />
              </div>
              <span className="drawer-nav-text">Read Aloud</span>
              <ChevronRight size={15} className="drawer-nav-arrow" />
            </button>
          </div>

          <div className="drawer-section-separator" />

          {/* SECTION C: ACCOUNT */}
          <div className="drawer-nav-group">
            <div className="drawer-nav-header-row">
              <span className="drawer-nav-section-title">Account</span>
            </div>

            {/* Sign In / Account / Sign Out */}
            <button 
              type="button" 
              className={`drawer-nav-item ${isAuthenticated ? 'auth-signout' : 'auth-signin'}`}
              onClick={handleAuthAction}
            >
              <div className="drawer-nav-icon-box">
                {isAuthenticated ? <LogOut size={18} /> : <LogIn size={18} />}
              </div>
              <span className="drawer-nav-text">
                {isAuthenticated ? 'Sign Out / Switch Account' : 'Sign In / Account'}
              </span>
              <ChevronRight size={15} className="drawer-nav-arrow" />
            </button>

            {/* Settings */}
            <button 
              type="button" 
              className="drawer-nav-item" 
              onClick={() => handleSettingsClick('general')}
            >
              <div className="drawer-nav-icon-box">
                <Settings size={18} />
              </div>
              <span className="drawer-nav-text">Settings</span>
              <ChevronRight size={15} className="drawer-nav-arrow" />
            </button>
          </div>
        </div>

        {/* 4. Drawer Footer with Maple Attribution (Swatches Removed) */}
        <div className="drawer-footer-strip">
          <div className="drawer-brand-footer-block">
            <p className="drawer-footer-creator">
              InfoBullets &bull; Curated with pride by <span className="creator-highlight">Maple</span>
            </p>
            <p className="drawer-footer-meta">
              Pure Black Editorial Design &bull; Canonical Attribution
            </p>
          </div>
        </div>

        {/* Lightweight dialog for in-session history / Audio preview */}
        {activePlaceholderModal && (
          <div className="drawer-modal-suboverlay" onClick={() => setActivePlaceholderModal(null)}>
            <div className="drawer-modal-box editorial-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-box-header">
                <div className="modal-box-title-group">
                  <Sparkles size={16} className="modal-box-icon gold-text" />
                  <h4>
                    {activePlaceholderModal === 'history' && 'Reading History'}
                    {activePlaceholderModal === 'readAloud' && 'Read Aloud (AI Audio)'}
                  </h4>
                </div>
                <button 
                  type="button" 
                  className="modal-box-close" 
                  onClick={() => setActivePlaceholderModal(null)}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="modal-box-content">
                {activePlaceholderModal === 'history' && (
                  <>
                    <p>
                      Your reading history is retained in session memory. Stories you view during this visit are tracked locally.
                    </p>
                    <div className="feature-status-card">
                      <Clock size={16} className="gold-text" />
                      <span>Saved stories and topic updates persist permanently in Supabase.</span>
                    </div>
                  </>
                )}

                {activePlaceholderModal === 'readAloud' && (
                  <>
                    <p>
                      InfoBullets text-to-speech audio wire delivers natural, human-cadence dispatches for breaking coverage.
                    </p>
                    <div className="feature-status-card">
                      <Volume2 size={16} className="gold-text" />
                      <span>Audio playback integration is in preview calibration.</span>
                    </div>
                  </>
                )}
              </div>

              <div className="modal-box-actions">
                <button 
                  type="button" 
                  className="btn-editorial-primary"
                  onClick={() => setActivePlaceholderModal(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileDrawer;
