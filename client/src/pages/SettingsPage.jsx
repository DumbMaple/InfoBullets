import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Settings, 
  Palette, 
  Bell, 
  User, 
  Shield, 
  Sliders, 
  BookOpen, 
  Layers, 
  Trash2, 
  LogOut, 
  ExternalLink, 
  Info, 
  Sparkles, 
  Lock, 
  Check, 
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNews } from '../context/NewsContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';

export const SettingsPage = () => {
  const navigate = useNavigate();
  const { 
    user, 
    isAuthenticated, 
    logout, 
    updateProfile, 
    changePassword, 
    deleteAccount,
    updatePreferences 
  } = useAuth();
  const { categories, unfollowTopic } = useNews();
  const { theme: currentTheme, setTheme, themes } = useTheme();

  const [activeTab, setActiveTab] = useState('profile');

  // Profile Form States
  const [displayName, setDisplayName] = useState(user?.name || '');
  const [profileMessage, setProfileMessage] = useState(null);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // General tab states
  const [readingMode, setReadingMode] = useState(user?.preferences?.readingMode || 'comfortable');
  const [selectedCategories, setSelectedCategories] = useState(
    user?.preferences?.categories || ['all', 'ai', 'technology', 'science', 'india']
  );
  const [generalMessage, setGeneralMessage] = useState(null);
  const [isSavingGeneral, setIsSavingGeneral] = useState(false);

  // Notifications tab states
  const [followedTopics, setFollowedTopics] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);

  // Security tab states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityNotice, setSecurityNotice] = useState(null);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Delete Account Confirmation Modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (user?.name) {
      setDisplayName(user.name);
    }
  }, [user]);

  useEffect(() => {
    const loadUserData = async () => {
      if (!isAuthenticated) return;
      setIsLoadingNotifications(true);
      try {
        const [subsRes, notifsRes] = await Promise.allSettled([
          api.get('/topics/subscriptions'),
          api.get('/topics/notifications')
        ]);

        if (subsRes.status === 'fulfilled' && subsRes.value?.subscriptions) {
          setFollowedTopics(subsRes.value.subscriptions);
        }
        if (notifsRes.status === 'fulfilled' && notifsRes.value?.notifications) {
          setNotifications(notifsRes.value.notifications);
        }
      } catch (err) {
        console.warn('Failed to load user settings data:', err.message);
      } finally {
        setIsLoadingNotifications(false);
      }
    };

    loadUserData();
  }, [isAuthenticated]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setProfileMessage({ type: 'error', text: 'Display name cannot be blank.' });
      return;
    }
    setIsUpdatingProfile(true);
    setProfileMessage(null);
    try {
      await updateProfile(displayName.trim(), user?.email);
      setProfileMessage({ type: 'success', text: 'Reader profile updated successfully.' });
      setTimeout(() => setProfileMessage(null), 3000);
    } catch (err) {
      setProfileMessage({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleSaveGeneral = async () => {
    setIsSavingGeneral(true);
    setGeneralMessage(null);
    try {
      if (isAuthenticated && updatePreferences) {
        await updatePreferences({
          readingMode,
          categories: selectedCategories
        });
      }
      localStorage.setItem('infobullets_preferences', JSON.stringify({ readingMode, categories: selectedCategories }));
      setGeneralMessage({ type: 'success', text: 'Feed preferences saved.' });
      setTimeout(() => setGeneralMessage(null), 3000);
    } catch (err) {
      setGeneralMessage({ type: 'error', text: err.message || 'Failed to save preferences.' });
    } finally {
      setIsSavingGeneral(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setSecurityNotice(null);

    if (newPassword.length < 8) {
      setSecurityNotice({ type: 'error', text: 'New password must contain at least 8 characters.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityNotice({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await changePassword(currentPassword, newPassword, confirmPassword);
      setSecurityNotice({ type: 'success', text: 'Password credentials successfully updated.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSecurityNotice(null), 4000);
    } catch (err) {
      setSecurityNotice({ type: 'error', text: err.message || 'Failed to update password.' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleUnfollowTopic = async (topicId) => {
    try {
      const cleanId = (topicId || '').toLowerCase().trim();
      if (unfollowTopic) {
        await unfollowTopic(cleanId);
      } else {
        await api.delete(`/topics/unsubscribe/${cleanId}`);
      }
      setFollowedTopics((prev) => prev.filter((t) => (t.topicId || t.topic_id)?.toLowerCase() !== cleanId));
    } catch (err) {
      console.error('Unsubscribe error:', err.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post('/topics/notifications/read', { all: true });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error('Mark read error:', err.message);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmInput !== 'DELETE') {
      setDeleteError('Please type "DELETE" exactly to confirm account deletion.');
      return;
    }

    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteAccount('DELETE');
      navigate('/');
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete account. Please try again.');
      setIsDeleting(false);
    }
  };

  const toggleCategory = (catId) => {
    setSelectedCategories((prev) => {
      if (prev.includes(catId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== catId);
      }
      return [...prev, catId];
    });
  };

  return (
    <div className="settings-page-root">
      <div className="container settings-page-container">
        {/* Navigation Breadcrumb / Back Link */}
        <div className="settings-page-header">
          <Link to="/" className="btn-back-link">
            <ArrowLeft size={16} />
            <span>Return to Dispatches</span>
          </Link>
          <div className="settings-title-group">
            <h1 className="settings-page-title">Editorial Account & Settings</h1>
            <p className="settings-page-subtitle">
              Manage your reader identity, visual theme, privacy controls, and followed dispatches.
            </p>
          </div>
        </div>

        {/* Master Settings Layout */}
        <div className="settings-page-card editorial-card">
          {/* Navigation Sidebar */}
          <nav className="settings-page-nav" aria-label="Settings Categories">
            <button
              type="button"
              className={`settings-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <User size={17} />
              <span>Reader Profile</span>
            </button>

            <button
              type="button"
              className={`settings-nav-btn ${activeTab === 'appearance' ? 'active' : ''}`}
              onClick={() => setActiveTab('appearance')}
            >
              <Palette size={17} />
              <span>Theme & Appearance</span>
            </button>

            <button
              type="button"
              className={`settings-nav-btn ${activeTab === 'general' ? 'active' : ''}`}
              onClick={() => setActiveTab('general')}
            >
              <Sliders size={17} />
              <span>Reading & Feed</span>
            </button>

            <button
              type="button"
              className={`settings-nav-btn ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              <Bell size={17} />
              <span>Followed Topics</span>
              {followedTopics.length > 0 && (
                <span className="nav-badge-pill">{followedTopics.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`settings-nav-btn ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <Shield size={17} />
              <span>Password & Security</span>
            </button>

            {isAuthenticated && (
              <button
                type="button"
                className={`settings-nav-btn danger ${activeTab === 'account' ? 'active' : ''}`}
                onClick={() => setActiveTab('account')}
              >
                <Trash2 size={17} />
                <span>Account Actions</span>
              </button>
            )}
          </nav>

          {/* Content Pane */}
          <div className="settings-page-content">
            {/* TAB 1: PROFILE */}
            {activeTab === 'profile' && (
              <div className="settings-section-pane">
                <div className="pane-header">
                  <h2 className="pane-title">Reader Profile Information</h2>
                  <p className="pane-desc">Your editorial identity in InfoBullets.</p>
                </div>

                {profileMessage && (
                  <div className={`auth-feedback-box ${profileMessage.type}`} role="alert">
                    {profileMessage.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
                    <span>{profileMessage.text}</span>
                  </div>
                )}

                <div className="profile-overview-card editorial-card">
                  <div className="profile-large-avatar">
                    {isAuthenticated ? user?.name?.charAt(0)?.toUpperCase() || 'U' : 'G'}
                  </div>
                  <div className="profile-overview-meta">
                    <h3 className="profile-meta-name">
                      {isAuthenticated ? user?.name : 'Guest Reader'}
                    </h3>
                    <span className="profile-meta-email">
                      {isAuthenticated ? user?.email : 'Local in-browser session'}
                    </span>
                    <div className="profile-badges-row">
                      <span className={`status-pill ${isAuthenticated ? 'member' : 'guest'}`}>
                        {isAuthenticated ? 'Accredited Member' : 'Guest Reader Pass'}
                      </span>
                      {user?.created_at && (
                        <span className="joined-date">
                          Member since {new Date(user.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {isAuthenticated ? (
                  <form onSubmit={handleProfileSubmit} className="profile-edit-form">
                    <div className="auth-field-group">
                      <label htmlFor="settings-name">Full Display Name</label>
                      <div className="input-field-wrapper">
                        <User size={16} className="field-icon gold-text" />
                        <input
                          id="settings-name"
                          type="text"
                          required
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="auth-field-group">
                      <label htmlFor="settings-email">Registered Email (Read Only)</label>
                      <div className="input-field-wrapper disabled">
                        <Lock size={16} className="field-icon" />
                        <input
                          id="settings-email"
                          type="email"
                          disabled
                          value={user?.email || ''}
                        />
                      </div>
                      <span className="field-note">
                        To protect your account security, contact editorial support to modify your verified email address.
                      </span>
                    </div>

                    <button
                      type="submit"
                      className="btn-editorial-primary"
                      disabled={isUpdatingProfile}
                    >
                      <Check size={16} />
                      <span>{isUpdatingProfile ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                    </button>
                  </form>
                ) : (
                  <div className="guest-action-card editorial-card">
                    <h3>Guest Browsing Mode</h3>
                    <p>
                      You are currently browsing as a guest. Create an InfoBullets account to save articles across devices, follow news beats, and participate in community voting.
                    </p>
                    <div className="guest-card-actions">
                      <Link to="/login" className="btn-editorial-primary">
                        Sign In to Existing Account
                      </Link>
                      <Link to="/register" className="btn-editorial-ghost">
                        Create Free Account
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: APPEARANCE / THEME */}
            {activeTab === 'appearance' && (
              <div className="settings-section-pane">
                <div className="pane-header">
                  <h2 className="pane-title">Theme & Visual Experience</h2>
                  <p className="pane-desc">
                    Choose one of three carefully balanced editorial themes. Your selection persists immediately across the entire website and saves to your account.
                  </p>
                </div>

                <div className="theme-selection-grid">
                  {Object.values(themes).map((t) => {
                    const isSelected = currentTheme === t.id;
                    return (
                      <div
                        key={t.id}
                        className={`theme-preview-card editorial-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => setTheme(t.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            setTheme(t.id);
                          }
                        }}
                      >
                        <div className="theme-card-header">
                          <div className="theme-header-left">
                            <span className="theme-card-name">{t.name}</span>
                            {isSelected && (
                              <span className="theme-active-badge">
                                <Check size={12} /> Active
                              </span>
                            )}
                          </div>
                          <span className="theme-label-sub">{t.label}</span>
                        </div>

                        <p className="theme-card-desc">{t.subtitle}</p>

                        {/* Visual Palette Swatches */}
                        <div className="theme-palette-swatches">
                          <div 
                            className="swatch-bubble" 
                            style={{ background: t.primaryBg, border: '1px solid rgba(128,128,128,0.3)' }} 
                            title={`Canvas Background: ${t.primaryBg}`} 
                          />
                          <div 
                            className="swatch-bubble" 
                            style={{ background: t.cardBg, border: '1px solid rgba(128,128,128,0.3)' }} 
                            title={`Card Surface: ${t.cardBg}`} 
                          />
                          <div 
                            className="swatch-bubble" 
                            style={{ background: t.textColor }} 
                            title={`Typography: ${t.textColor}`} 
                          />
                          <div 
                            className="swatch-bubble" 
                            style={{ background: t.accentColor }} 
                            title={`Accent: ${t.accentColor}`} 
                          />
                        </div>

                        <button
                          type="button"
                          className={`btn-apply-theme ${isSelected ? 'active' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setTheme(t.id);
                          }}
                        >
                          {isSelected ? 'Currently Applied' : `Apply ${t.name} Theme`}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="theme-info-callout editorial-card">
                  <Sparkles size={18} className="gold-text" />
                  <div className="callout-text">
                    <strong>Persistent & Universal</strong>
                    <p>
                      Themes dynamically restyle navigation headers, news cards, article detail pages, drawer panels, and modal dialogs with zero color leakage.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: READING & FEED */}
            {activeTab === 'general' && (
              <div className="settings-section-pane">
                <div className="pane-header">
                  <h2 className="pane-title">Reading & Feed Preferences</h2>
                  <p className="pane-desc">Customize layout density and default topics.</p>
                </div>

                {generalMessage && (
                  <div className={`auth-feedback-box ${generalMessage.type}`} role="alert">
                    <Check size={16} />
                    <span>{generalMessage.text}</span>
                  </div>
                )}

                <div className="settings-form-section">
                  <label className="settings-section-label">Reading View Density</label>
                  <div className="density-selector-group">
                    <button
                      type="button"
                      className={`density-option-btn ${readingMode === 'comfortable' ? 'active' : ''}`}
                      onClick={() => setReadingMode('comfortable')}
                    >
                      <BookOpen size={18} className="gold-text" />
                      <div className="density-option-info">
                        <span className="density-title">Comfortable</span>
                        <span className="density-desc">Spacious editorial headline slider & media banners</span>
                      </div>
                      {readingMode === 'comfortable' && <Check size={16} className="density-check" />}
                    </button>

                    <button
                      type="button"
                      className={`density-option-btn ${readingMode === 'compact' ? 'active' : ''}`}
                      onClick={() => setReadingMode('compact')}
                    >
                      <Layers size={18} className="gold-text" />
                      <div className="density-option-info">
                        <span className="density-title">Compact</span>
                        <span className="density-desc">High-density wire view optimized for rapid scanning</span>
                      </div>
                      {readingMode === 'compact' && <Check size={16} className="density-check" />}
                    </button>
                  </div>
                </div>

                <div className="settings-form-section">
                  <label className="settings-section-label">Default Subscribed Categories</label>
                  <p className="settings-helper-text">Select topics highlighted in your wire stream:</p>
                  <div className="category-selection-grid">
                    {categories.slice(0, 12).map((cat) => {
                      const isChecked = selectedCategories.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          className={`category-toggle-chip ${isChecked ? 'active' : ''}`}
                          onClick={() => toggleCategory(cat.id)}
                        >
                          <span className="chip-indicator">
                            {isChecked ? <Check size={12} /> : null}
                          </span>
                          <span>{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-editorial-primary"
                  onClick={handleSaveGeneral}
                  disabled={isSavingGeneral}
                >
                  <Check size={16} />
                  <span>{isSavingGeneral ? 'Saving...' : 'Save Preferences'}</span>
                </button>
              </div>
            )}

            {/* TAB 4: FOLLOWED TOPICS */}
            {activeTab === 'notifications' && (
              <div className="settings-section-pane">
                <div className="pane-header">
                  <div className="pane-header-title-row">
                    <h2 className="pane-title">Followed Topics & Notifications</h2>
                    {notifications.some((n) => !n.read) && (
                      <button 
                        type="button" 
                        className="btn-mark-all-read"
                        onClick={handleMarkAllRead}
                      >
                        Mark All Read
                      </button>
                    )}
                  </div>
                  <p className="pane-desc">
                    Manage the topics you follow and review persistent dispatch alerts.
                  </p>
                </div>

                <div className="settings-form-section">
                  <label className="settings-section-label">
                    Followed Topics ({followedTopics.length})
                  </label>
                  {!isAuthenticated ? (
                    <div className="auth-required-hint editorial-card">
                      <p>Sign in to your account to follow topics and receive personalized wire dispatches.</p>
                      <Link to="/login" className="btn-editorial-primary">
                        Sign In Now
                      </Link>
                    </div>
                  ) : followedTopics.length === 0 ? (
                    <div className="empty-sub-topics-box editorial-card">
                      <Bell size={24} className="gold-text" />
                      <p className="empty-title">No Followed Topics Yet</p>
                      <span className="empty-sub-hint">
                        Follow topics in the Explore Topics modal to build your custom wire.
                      </span>
                    </div>
                  ) : (
                    <div className="followed-topics-tags-list">
                      {followedTopics.map((sub) => {
                        const topicKey = sub.topicId || sub.topic_id;
                        return (
                          <div key={topicKey} className="followed-topic-pill-tag">
                            <span className="topic-hash gold-text">#</span>
                            <span className="topic-label-text">
                              {sub.topicLabel || sub.topic_label || topicKey}
                            </span>
                            <button
                              type="button"
                              className="btn-remove-sub-topic"
                              onClick={() => handleUnfollowTopic(topicKey)}
                              title="Unfollow this topic"
                              aria-label={`Unfollow ${topicKey}`}
                            >
                              <X size={12} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="settings-form-section">
                  <label className="settings-section-label">
                    In-App Notification Wire ({notifications.length})
                  </label>
                  {isLoadingNotifications ? (
                    <div className="loading-notifs-spinner">Loading notifications...</div>
                  ) : notifications.length === 0 ? (
                    <div className="empty-notifs-box editorial-card">
                      <p>No unread notifications. Breaking stories on followed topics will appear here.</p>
                    </div>
                  ) : (
                    <div className="notifications-history-list">
                      {notifications.slice(0, 8).map((notif) => (
                        <div 
                          key={notif.id} 
                          className={`notif-item-row editorial-card ${notif.read ? 'read' : 'unread'}`}
                        >
                          <div className="notif-indicator-dot" />
                          <div className="notif-body">
                            <span className="notif-title">{notif.title}</span>
                            <p className="notif-message">{notif.message}</p>
                            <span className="notif-time">
                              {new Date(notif.created_at || notif.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {notif.url && (
                            <a 
                              href={notif.url} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="notif-link"
                            >
                              <span>Read Source</span>
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: PASSWORD & SECURITY */}
            {activeTab === 'security' && (
              <div className="settings-section-pane">
                <div className="pane-header">
                  <h2 className="pane-title">Password & Authentication Security</h2>
                  <p className="pane-desc">
                    Update your account credentials. Passwords are securely hashed with bcrypt via Supabase Auth.
                  </p>
                </div>

                {securityNotice && (
                  <div className={`auth-feedback-box ${securityNotice.type}`} role="alert">
                    {securityNotice.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
                    <span>{securityNotice.text}</span>
                  </div>
                )}

                {isAuthenticated ? (
                  <form onSubmit={handlePasswordSubmit} className="security-form">
                    <div className="auth-field-group">
                      <label htmlFor="curr-password">Current Password</label>
                      <div className="input-field-wrapper">
                        <Lock size={16} className="field-icon gold-text" />
                        <input
                          id="curr-password"
                          type="password"
                          required
                          placeholder="••••••••"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="auth-field-group">
                      <label htmlFor="settings-new-password">New Password (Min 8 Characters)</label>
                      <div className="input-field-wrapper">
                        <Lock size={16} className="field-icon gold-text" />
                        <input
                          id="settings-new-password"
                          type="password"
                          required
                          placeholder="Enter secure new password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          minLength={8}
                        />
                      </div>
                    </div>

                    <div className="auth-field-group">
                      <label htmlFor="settings-confirm-password">Confirm New Password</label>
                      <div className="input-field-wrapper">
                        <ShieldCheck size={16} className="field-icon gold-text" />
                        <input
                          id="settings-confirm-password"
                          type="password"
                          required
                          placeholder="Repeat new password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          minLength={8}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="btn-editorial-primary"
                      disabled={isUpdatingPassword}
                    >
                      <ShieldCheck size={16} />
                      <span>{isUpdatingPassword ? 'Updating Password...' : 'Save New Password'}</span>
                    </button>
                  </form>
                ) : (
                  <div className="auth-required-hint editorial-card">
                    <p>You must be signed in to change password credentials.</p>
                    <Link to="/login" className="btn-editorial-primary">
                      Sign In Now
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: ACCOUNT ACTIONS */}
            {activeTab === 'account' && isAuthenticated && (
              <div className="settings-section-pane">
                <div className="pane-header">
                  <h2 className="pane-title">Account Actions</h2>
                  <p className="pane-desc">Sign out or permanently delete your InfoBullets account.</p>
                </div>

                <div className="account-action-card editorial-card">
                  <div className="action-card-text">
                    <h3 className="action-card-title">Sign Out of Reader Session</h3>
                    <p className="action-card-desc">
                      Clears local tokens, private bookmarks, and personal subscriptions from this browser.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-editorial-ghost"
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>

                <div className="account-action-card danger editorial-card">
                  <div className="action-card-text">
                    <h3 className="action-card-title danger">Delete Reader Account</h3>
                    <p className="action-card-desc">
                      Permanently removes your account, bookmarks, community votes, and topic subscriptions from Supabase. This action cannot be undone.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-danger-action"
                    onClick={() => {
                      setDeleteConfirmInput('');
                      setDeleteError('');
                      setShowDeleteModal(true);
                    }}
                  >
                    <Trash2 size={16} />
                    <span>Delete Account...</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Account Modal Dialog */}
      {showDeleteModal && (
        <div className="modal-backdrop-overlay" onClick={() => setShowDeleteModal(false)}>
          <div 
            className="delete-account-modal editorial-card"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
          >
            <div className="delete-modal-header">
              <AlertCircle size={24} className="danger-icon" />
              <h3>Confirm Account Deletion</h3>
            </div>
            <p className="delete-modal-warning">
              This will permanently delete your account, bookmarks, votes, and topic preferences from our database.
            </p>
            <p className="delete-modal-instruction">
              Please type <strong>DELETE</strong> below to confirm:
            </p>

            {deleteError && (
              <div className="auth-feedback-box error" role="alert">
                <span>{deleteError}</span>
              </div>
            )}

            <input
              type="text"
              className="delete-confirm-input"
              placeholder="Type DELETE"
              value={deleteConfirmInput}
              onChange={(e) => setDeleteConfirmInput(e.target.value)}
            />

            <div className="delete-modal-buttons">
              <button
                type="button"
                className="btn-cancel-dialog"
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-confirm-delete"
                onClick={handleDeleteAccount}
                disabled={isDeleting || deleteConfirmInput !== 'DELETE'}
              >
                {isDeleting ? 'Deleting...' : 'Permanently Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;

