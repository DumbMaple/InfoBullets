import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Bookmark, 
  User, 
  X, 
  Menu
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNews } from '../../context/NewsContext';

export const Navbar = ({ 
  onViewSaved, 
  currentView, 
  onOpenPreferences, 
  onOpenProfileDrawer 
}) => {
  const navigate = useNavigate();
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const { searchQuery, setSearchQuery, savedArticles } = useNews();
  const [localQuery, setLocalQuery] = useState(searchQuery);

  // Sync local query if search query is reset globally
  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  // Debounce search input to avoid unnecessary API requests
  useEffect(() => {
    if (localQuery.trim() === searchQuery) return;

    const timer = setTimeout(() => {
      if (localQuery.trim().length >= 2 || localQuery.trim().length === 0) {
        navigate('/');
        setSearchQuery(localQuery.trim());
      }
    }, 380);

    return () => clearTimeout(timer);
  }, [localQuery, searchQuery, navigate, setSearchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate('/');
    setSearchQuery(localQuery.trim());
  };

  const handleClearSearch = () => {
    setLocalQuery('');
    setSearchQuery('');
  };

  const handleBrandClick = () => {
    navigate('/');
    onViewSaved(false);
    setSearchQuery('');
    setLocalQuery('');
  };

  return (
    <header className="navbar-header" id="infobullets-top-header">
      <div className="container navbar-inner">
        {/* Top-Left: Profile Avatar & InfoBullets Brand Logo */}
        <div className="header-left-group">
          {/* Profile Avatar Button (Opens Side Drawer) */}
          <button
            type="button"
            id="nav-profile-avatar-btn"
            className="header-avatar-btn"
            onClick={onOpenProfileDrawer}
            title={isAuthenticated ? `Account: ${user?.name}` : 'Open Profile & Navigation Drawer'}
            aria-label="Open profile and editorial navigation drawer"
          >
            <div className="header-avatar-circle">
              {isAuthenticated ? (
                user?.name?.charAt(0)?.toUpperCase() || 'U'
              ) : (
                <User size={18} />
              )}
            </div>
            <span className="avatar-menu-hint" aria-hidden="true">
              <Menu size={11} className="avatar-menu-icon" />
            </span>
          </button>

          {/* InfoBullets Brand Logo */}
          <div 
            className="brand-logo" 
            id="nav-brand-logo"
            onClick={handleBrandClick}
            role="button"
            tabIndex={0}
            title="Return to InfoBullets Editorial Home"
          >
            <div className="brand-crest-mark">
              <span className="crest-bar bar-1"></span>
              <span className="crest-bar bar-2"></span>
              <span className="crest-bar bar-3"></span>
            </div>
            <div className="brand-text-group">
              <span className="brand-name">
                Info<span className="brand-highlight">Bullets</span>
              </span>
              <span className="brand-badge">EDITORIAL DISPATCH</span>
            </div>
          </div>
        </div>

        {/* Center: Prominent & Accessible Search Bar */}
        <div className="header-center-group">
          <form 
            className="search-form" 
            onSubmit={handleSearchSubmit} 
            id="nav-search-form"
            role="search"
          >
            <div className="search-input-wrapper">
              <Search className="search-icon" size={17} aria-hidden="true" />
              <input
                id="global-search-input"
                type="text"
                placeholder="Search breaking tech, AI models, global markets..."
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                className="search-input"
                aria-label="Search breaking tech, AI models, global markets"
              />
              {localQuery ? (
                <button
                  type="button"
                  id="search-clear-btn"
                  onClick={handleClearSearch}
                  className="search-clear-btn"
                  title="Clear Search"
                  aria-label="Clear search query"
                >
                  <X size={15} />
                </button>
              ) : (
                <kbd className="search-shortcut-hint" title="Press Enter to search">
                  Enter
                </kbd>
              )}
            </div>
          </form>
        </div>

        {/* Top-Right: Saved Stories and Reader Quick Controls */}
        <div className="nav-actions">
          {/* Saved Articles Shortcut */}
          <button
            id="nav-saved-btn"
            className={`nav-icon-btn ${currentView === 'saved' ? 'active' : ''}`}
            onClick={() => {
              navigate('/');
              onViewSaved(currentView !== 'saved');
            }}
            title="View saved stories"
            aria-label={`Saved stories (${savedArticles.length})`}
          >
            <Bookmark size={17} />
            <span className="nav-btn-label">Saved</span>
            {savedArticles.length > 0 && (
              <span className="nav-counter-badge" id="nav-saved-count">
                {savedArticles.length}
              </span>
            )}
          </button>

          {/* User Sign In / Profile Quick Button */}
          {isAuthenticated ? (
            <button
              id="nav-auth-user-btn"
              className="nav-user-pill-btn"
              onClick={onOpenProfileDrawer}
              title="Open Account Menu"
            >
              <span className="nav-user-firstname">
                {user?.name?.split(' ')[0]}
              </span>
            </button>
          ) : (
            <button
              id="nav-signin-btn"
              className="btn-header-signin"
              onClick={() => openAuthModal('login')}
              title="Sign in to your InfoBullets account"
            >
              <User size={15} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
