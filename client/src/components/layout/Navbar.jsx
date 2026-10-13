import React, { useState } from 'react';
import { 
  Search, 
  Bookmark, 
  User, 
  LogOut, 
  Sparkles, 
  X, 
  Sliders, 
  Menu 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNews } from '../../context/NewsContext';

export const Navbar = ({ onViewSaved, currentView, onOpenPreferences }) => {
  const { user, isAuthenticated, logout, openAuthModal } = useAuth();
  const { searchQuery, setSearchQuery, savedArticles, activeCategory } = useNews();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(localQuery);
  };

  const handleClearSearch = () => {
    setLocalQuery('');
    setSearchQuery('');
  };

  return (
    <header className="navbar-header">
      <div className="container navbar-inner">
        {/* Brand Logo */}
        <div 
          className="brand-logo" 
          id="nav-brand-logo"
          onClick={() => {
            onViewSaved(false);
            setSearchQuery('');
            setLocalQuery('');
          }}
          role="button"
          tabIndex={0}
        >
          <div className="logo-icon-wrapper">
            <span className="logo-dot blue"></span>
            <span className="logo-dot indigo"></span>
            <span className="logo-dot purple"></span>
          </div>
          <div className="brand-text-group">
            <span className="brand-name">Info<span className="brand-highlight">Bullets</span></span>
            <span className="brand-badge">EDITORIAL</span>
          </div>
        </div>

        {/* Global Search Bar */}
        <form className="search-form" onSubmit={handleSearchSubmit} id="nav-search-form">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={17} />
            <input
              id="global-search-input"
              type="text"
              placeholder="Search breaking tech, AI models, markets..."
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              className="search-input"
            />
            {localQuery && (
              <button
                type="button"
                id="search-clear-btn"
                onClick={handleClearSearch}
                className="search-clear-btn"
                title="Clear Search"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </form>

        {/* Actions & Profile */}
        <div className="nav-actions">
          {/* Live indicator badge */}
          <div className="live-indicator-pill" title="Real-time news stream active">
            <span className="live-pulse"></span>
            <span className="live-text">LIVE WIRE</span>
          </div>

          {/* Saved Articles Toggle */}
          <button
            id="nav-saved-btn"
            className={`nav-icon-btn ${currentView === 'saved' ? 'active' : ''}`}
            onClick={() => onViewSaved(currentView !== 'saved')}
            title="Saved Articles"
          >
            <Bookmark size={18} />
            <span className="nav-btn-label">Saved</span>
            {savedArticles.length > 0 && (
              <span className="nav-counter-badge">{savedArticles.length}</span>
            )}
          </button>

          {/* User Auth / Profile Dropdown */}
          {isAuthenticated ? (
            <div className="profile-dropdown-container">
              <button
                id="user-profile-menu-btn"
                className="user-profile-trigger"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <div className="avatar-circle">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <span className="user-name-label">{user?.name?.split(' ')[0]}</span>
              </button>

              {dropdownOpen && (
                <div className="dropdown-menu glass-panel">
                  <div className="dropdown-user-header">
                    <p className="dropdown-user-name">{user?.name}</p>
                    <p className="dropdown-user-email">{user?.email}</p>
                  </div>
                  <div className="dropdown-divider"></div>
                  <button
                    className="dropdown-item"
                    id="menu-topic-preferences"
                    onClick={() => {
                      setDropdownOpen(false);
                      onOpenPreferences();
                    }}
                  >
                    <Sliders size={16} />
                    <span>Topic Preferences</span>
                  </button>
                  <button
                    className="dropdown-item"
                    id="menu-saved-stories"
                    onClick={() => {
                      setDropdownOpen(false);
                      onViewSaved(true);
                    }}
                  >
                    <Bookmark size={16} />
                    <span>Saved Stories ({savedArticles.length})</span>
                  </button>
                  <div className="dropdown-divider"></div>
                  <button
                    className="dropdown-item logout"
                    id="menu-logout-btn"
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              id="nav-signin-btn"
              className="btn-primary-glass"
              onClick={() => openAuthModal('login')}
            >
              <User size={16} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
