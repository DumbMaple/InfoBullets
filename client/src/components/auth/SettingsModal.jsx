import React, { useState, useEffect } from 'react';
import { 
  X, 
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
  Sparkles, 
  Lock, 
  Check, 
  ShieldCheck,
  AlertCircle 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNews } from '../../context/NewsContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';

export const SettingsModal = ({ isOpen, onClose, initialTab = 'general' }) => {
  const { 
    user, 
    isAuthenticated, 
    logout, 
    openAuthModal, 
    updatePreferences, 
    updateProfile, 
    changePassword, 
    deleteAccount 
  } = useAuth();
  const { categories, unfollowTopic } = useNews();
  const { theme: currentTheme, setTheme, themes } = useTheme();

  const [activeTab, setActiveTab] = useState(initialTab);
  
  // General tab states
  const [readingMode, setReadingMode] = useState(user?.preferences?.readingMode || 'comfortable');
  const [selectedCategories, setSelectedCategories] = useState(
    user?.preferences?.categories || ['all', 'ai', 'technology', 'science', 'india']
  );
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Profile tab states
  const [displayName, setDisplayName] = useState(user?.name || '');
  const [profileNotice, setProfileNotice] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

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

  // Delete Confirmation state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      loadNotificationsAndSubscriptions();
      if (user?.name) setDisplayName(user.name);
    }
  }, [isOpen, initialTab, isAuthenticated, user]);

  const loadNotificationsAndSubscriptions = async () => {
    if (!isAuthenticated) {
      setFollowedTopics([]);
      setNotifications([]);
      return;
    }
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
      console.warn('Failed to load topic settings:', err.message);
    } finally {
      setIsLoadingNotifications(false);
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

  const handleSaveGeneral = async () => {
    setIsSaving(true);
    try {
      if (isAuthenticated && updatePreferences) {
        await updatePreferences({
          readingMode,
          categories: selectedCategories
        });
      }
      localStorage.setItem('infobullets_preferences', JSON.stringify({ readingMode, categories: selectedCategories }));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      console.error('Failed to save preferences:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setProfileNotice({ type: 'error', text: 'Name cannot be empty.' });
      return;
    }
    setIsSavingProfile(true);
    try {
      await updateProfile(displayName.trim(), user?.email);
      setProfileNotice({ type: 'success', text: 'Profile name successfully updated.' });
      setTimeout(() => setProfileNotice(null), 3000);
    } catch (err) {
      setProfileNotice({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setIsSavingProfile(false);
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

  const handleMarkAllNotificationsRead = async () => {
    try {
      await api.post('/topics/notifications/read', { all: true });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error('Mark read error:', err.message);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setSecurityNotice(null);

    if (newPassword.length < 8) {
      setSecurityNotice({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityNotice({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await changePassword(currentPassword, newPassword, confirmPassword);
      setSecurityNotice({ type: 'success', text: 'Password successfully updated!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSecurityNotice(null), 3500);
    } catch (err) {
      setSecurityNotice({ type: 'error', text: err.message || 'Failed to update password.' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteAccountSubmit = async () => {
    if (deleteInput !== 'DELETE') {
      setDeleteError('Please type "DELETE" exactly to confirm.');
      return;
    }
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteAccount('DELETE');
      setShowDeleteConfirm(false);
      onClose();
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete account.');
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="settings-modal-backdrop" 
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Settings and Preferences"
    >
      <div 
        className="settings-modal-window editorial-card" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Strip */}
        <div className="settings-modal-header">
          <div className="settings-header-left">
            <Settings size={20} className="settings-header-icon gold-text" />
            <h2 className="settings-modal-title">Settings & Preferences</h2>
            <span className="settings-modal-badge">Editorial Wire</span>
          </div>
          <button 
            type="button" 
            className="settings-modal-close" 
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        {/* Responsive Body Layout: Nav Sidebar + Content View */}
        <div className="settings-modal-body">
          {/* Navigation Tabs */}
          <nav className="settings-modal-sidebar" aria-label="Settings Views">
            <button
              type="button"
              className={`settings-nav-item ${activeTab === 'general' ? 'active' : ''}`}
              onClick={() => setActiveTab('general')}
            >
              <Sliders size={16} />
              <span>General</span>
            </button>

            <button
              type="button"
              className={`settings-nav-item ${activeTab === 'appearance' ? 'active' : ''}`}
              onClick={() => setActiveTab('appearance')}
            >
              <Palette size={16} />
              <span>Theme</span>
            </button>

            <button
              type="button"
              className={`settings-nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              <Bell size={16} />
              <span>Followed Topics</span>
              {followedTopics.length > 0 && (
                <span className="nav-badge-pill">{followedTopics.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`settings-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <User size={16} />
              <span>Profile</span>
            </button>

            <button
              type="button"
              className={`settings-nav-item ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <Shield size={16} />
              <span>Security</span>
            </button>
          </nav>

          {/* Tab Content Panes */}
          <div className="settings-content-pane">
            {/* VIEW 1: GENERAL */}
            {activeTab === 'general' && (
              <div className="settings-view-pane">
                <div className="pane-header">
                  <h3 className="pane-title">Reading & Feed Preferences</h3>
                  <p className="pane-desc">Customize layout density and default topics.</p>
                </div>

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

                <div className="pane-action-bar">
                  <button
                    type="button"
                    className="btn-editorial-primary"
                    onClick={handleSaveGeneral}
                    disabled={isSaving}
                  >
                    {saveSuccess ? (
                      <>
                        <Check size={16} />
                        <span>Preferences Saved</span>
                      </>
                    ) : (
                      <span>{isSaving ? 'Saving...' : 'Save Preferences'}</span>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* VIEW 2: APPEARANCE (3 FUNCTIONAL THEMES) */}
            {activeTab === 'appearance' && (
              <div className="settings-view-pane">
                <div className="pane-header">
                  <h3 className="pane-title">Editorial Theme Selection</h3>
                  <p className="pane-desc">
                    Choose one of three dedicated themes. Changes apply immediately across all navigation, cards, reading pages, and modals.
                  </p>
                </div>

                <div className="theme-options-stack">
                  {Object.values(themes).map((t) => {
                    const isSelected = currentTheme === t.id;
                    return (
                      <div
                        key={t.id}
                        className={`modal-theme-card editorial-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => setTheme(t.id)}
                      >
                        <div className="modal-theme-top">
                          <div className="modal-theme-name-box">
                            <span className="theme-title">{t.name}</span>
                            {isSelected && (
                              <span className="theme-active-tag">
                                <Check size={12} /> Active
                              </span>
                            )}
                          </div>
                          <span className="theme-card-sublabel">{t.label}</span>
                        </div>

                        <p className="modal-theme-desc">{t.subtitle}</p>

                        <div className="modal-theme-swatches">
                          <span 
                            className="swatch-bubble" 
                            style={{ background: t.primaryBg, border: '1px solid rgba(128,128,128,0.3)' }} 
                            title={`Canvas: ${t.primaryBg}`} 
                          />
                          <span 
                            className="swatch-bubble" 
                            style={{ background: t.cardBg, border: '1px solid rgba(128,128,128,0.3)' }} 
                            title={`Card: ${t.cardBg}`} 
                          />
                          <span 
                            className="swatch-bubble" 
                            style={{ background: t.textColor }} 
                            title={`Text: ${t.textColor}`} 
                          />
                          <span 
                            className="swatch-bubble" 
                            style={{ background: t.accentColor }} 
                            title={`Accent: ${t.accentColor}`} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* VIEW 3: NOTIFICATIONS & FOLLOWED TOPICS */}
            {activeTab === 'notifications' && (
              <div className="settings-view-pane">
                <div className="pane-header">
                  <div className="pane-header-title-row">
                    <h3 className="pane-title">Followed Topics & Notifications</h3>
                    {notifications.some((n) => !n.read) && (
                      <button 
                        type="button" 
                        className="btn-mark-all-read"
                        onClick={handleMarkAllNotificationsRead}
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
                    <div className="auth-required-hint">
                      <p>Sign in to your account to follow topics and receive personalized wire dispatches.</p>
                      <button 
                        type="button" 
                        className="btn-editorial-primary" 
                        onClick={() => {
                          onClose();
                          openAuthModal('login');
                        }}
                      >
                        Sign In Now
                      </button>
                    </div>
                  ) : followedTopics.length === 0 ? (
                    <div className="empty-sub-topics-box">
                      <Bell size={24} className="empty-sub-icon gold-text" />
                      <p className="empty-title">No Followed Topics Yet</p>
                      <span className="empty-sub-hint">
                        Click "Explore Topics" in the top bar to follow news categories.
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
                    <div className="empty-notifs-box">
                      <p>No unread notifications. Breaking stories on followed topics will appear here.</p>
                    </div>
                  ) : (
                    <div className="notifications-history-list">
                      {notifications.slice(0, 8).map((notif) => (
                        <div 
                          key={notif.id} 
                          className={`notif-item-row ${notif.read ? 'read' : 'unread'}`}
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

            {/* VIEW 4: PROFILE */}
            {activeTab === 'profile' && (
              <div className="settings-view-pane">
                <div className="pane-header">
                  <h3 className="pane-title">Reader Profile</h3>
                  <p className="pane-desc">Your editorial identity and preferences.</p>
                </div>

                {profileNotice && (
                  <div className={`auth-feedback-box ${profileNotice.type}`} role="alert">
                    {profileNotice.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
                    <span>{profileNotice.text}</span>
                  </div>
                )}

                <div className="profile-card-section editorial-card">
                  <div className="profile-card-avatar">
                    {isAuthenticated ? user?.name?.charAt(0)?.toUpperCase() || 'U' : 'G'}
                  </div>
                  <div className="profile-card-details">
                    <h4 className="profile-display-name">
                      {isAuthenticated ? user?.name : 'Guest Reader'}
                    </h4>
                    <span className="profile-display-email">
                      {isAuthenticated ? user?.email : 'Local in-memory guest profile'}
                    </span>
                    <div className="profile-tags-row">
                      <span className={`profile-status-pill ${isAuthenticated ? 'member' : 'guest'}`}>
                        {isAuthenticated ? 'Accredited Member' : 'Guest Pass'}
                      </span>
                      <span className="profile-status-pill">
                        {followedTopics.length} Followed Topics
                      </span>
                    </div>
                  </div>
                </div>

                {isAuthenticated ? (
                  <form onSubmit={handleProfileUpdate} className="profile-modal-form">
                    <div className="input-group">
                      <label>Display Name</label>
                      <div className="input-field-wrapper">
                        <User size={15} className="field-icon gold-text" />
                        <input
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="profile-actions-strip">
                      <button
                        type="submit"
                        className="btn-editorial-primary"
                        disabled={isSavingProfile}
                      >
                        <Check size={15} />
                        <span>{isSavingProfile ? 'Saving...' : 'Update Name'}</span>
                      </button>

                      <button
                        type="button"
                        className="btn-editorial-ghost"
                        onClick={() => {
                          onClose();
                          logout();
                        }}
                      >
                        <LogOut size={15} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="guest-conversion-banner">
                    <p>Sign in to sync your saved stories, followed topics, and community votes permanently in Supabase.</p>
                    <button 
                      type="button" 
                      className="btn-editorial-primary"
                      onClick={() => {
                        onClose();
                        openAuthModal('login');
                      }}
                    >
                      Sign In / Register
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* VIEW 5: SECURITY */}
            {activeTab === 'security' && (
              <div className="settings-view-pane">
                <div className="pane-header">
                  <h3 className="pane-title">Security & Session Credentials</h3>
                  <p className="pane-desc">Manage account access, password verification, and authentication tokens.</p>
                </div>

                {securityNotice && (
                  <div className={`auth-feedback-box ${securityNotice.type}`} role="alert">
                    {securityNotice.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
                    <span>{securityNotice.text}</span>
                  </div>
                )}

                {isAuthenticated ? (
                  <form onSubmit={handlePasswordUpdate} className="security-form">
                    <div className="input-group">
                      <label>Current Password</label>
                      <div className="input-field-wrapper">
                        <Lock size={15} className="field-icon gold-text" />
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="input-group">
                      <label>New Password (Min 8 Characters)</label>
                      <div className="input-field-wrapper">
                        <Lock size={15} className="field-icon gold-text" />
                        <input
                          type="password"
                          placeholder="Enter secure new password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          minLength={8}
                          required
                        />
                      </div>
                    </div>

                    <div className="input-group">
                      <label>Confirm New Password</label>
                      <div className="input-field-wrapper">
                        <ShieldCheck size={15} className="field-icon gold-text" />
                        <input
                          type="password"
                          placeholder="Confirm new password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          minLength={8}
                          required
                        />
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      className="btn-editorial-primary"
                      disabled={isUpdatingPassword}
                    >
                      <ShieldCheck size={15} />
                      <span>{isUpdatingPassword ? 'Updating...' : 'Update Password Credentials'}</span>
                    </button>

                    <div className="delete-account-trigger-section">
                      <button
                        type="button"
                        className="btn-delete-trigger-link"
                        onClick={() => {
                          setDeleteInput('');
                          setDeleteError('');
                          setShowDeleteConfirm(true);
                        }}
                      >
                        <Trash2 size={14} />
                        <span>Delete Reader Account</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="auth-required-hint">
                    <p>Sign in to manage security credentials.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Delete Confirmation Overlay */}
        {showDeleteConfirm && (
          <div className="delete-confirm-overlay" onClick={() => setShowDeleteConfirm(false)}>
            <div 
              className="delete-confirm-box editorial-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="delete-box-header">
                <AlertCircle size={22} className="danger-icon" />
                <h4>Permanently Delete Account?</h4>
              </div>
              <p className="delete-box-desc">
                This action is irreversible. All your bookmarks, topic subscriptions, and votes will be permanently purged.
              </p>
              <p className="delete-box-prompt">Type <strong>DELETE</strong> to confirm:</p>

              {deleteError && (
                <div className="auth-feedback-box error">
                  <span>{deleteError}</span>
                </div>
              )}

              <input
                type="text"
                className="delete-input-field"
                placeholder="Type DELETE"
                value={deleteInput}
                onChange={(e) => setDeleteInput(e.target.value)}
              />

              <div className="delete-box-buttons">
                <button
                  type="button"
                  className="btn-cancel-dialog"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-confirm-delete"
                  onClick={handleDeleteAccountSubmit}
                  disabled={isDeleting || deleteInput !== 'DELETE'}
                >
                  {isDeleting ? 'Deleting...' : 'Delete Account'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsModal;
