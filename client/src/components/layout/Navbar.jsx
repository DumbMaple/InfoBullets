import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Bookmark, 
  User, 
  X, 
  Menu,
  Sparkles,
  Bot,
  Compass,
  MapPin,
  Sliders,
  Home
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNews } from '../../context/NewsContext';
import { useIntelligence } from '../../context/IntelligenceContext';

export const Navbar = ({ 
  onViewSaved, 
  currentView, 
  onOpenPreferences, 
  onOpenProfileDrawer,
  onNavigateHome,
  onNavigateForYou,
  onNavigateExplore,
  onNavigateRegions
}) => {
  const navigate = useNavigate();
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const { searchQuery, setSearchQuery, savedArticles } = useNews();
  const { openIntelligence } = useIntelligence();
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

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

        {/* Top-Right: Saved Stories, Mobile Search Trigger and Reader Quick Controls */}
        <div className="nav-actions">
          {/* Mobile-Only Search Trigger Button */}
          <button
            type="button"
            className="mobile-search-toggle-btn"
            id="mobile-search-trigger"
            onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
            aria-label={isMobileSearchOpen ? "Close search bar" : "Open search bar"}
            title="Search news"
          >
            {isMobileSearchOpen ? <X size={17} /> : <Search size={17} />}
          </button>

          {/* InfoBot Quick Launcher (Desktop/Tablet) */}
          <button
            type="button"
            id="nav-intelligence-header-btn"
            className="nav-intelligence-pill-btn"
            onClick={() => openIntelligence()}
            title="Open InfoBot AI Companion"
            aria-label="Open InfoBot AI Companion"
          >
            <Sparkles size={15} className="gold-text" />
            <span className="intel-btn-text">InfoBot</span>
            <span className="intel-header-badge">AI</span>
          </button>

          {/* Saved Articles Shortcut (Desktop/Tablet) */}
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

      {/* Mobile Collapsible Search Tray */}
      {isMobileSearchOpen && (
        <div className="mobile-search-tray" id="mobile-search-tray">
          <form 
            className="mobile-search-form" 
            onSubmit={(e) => {
              handleSearchSubmit(e);
              setIsMobileSearchOpen(false);
            }} 
            role="search"
          >
            <Search className="search-icon" size={16} aria-hidden="true" />
            <input
              id="mobile-search-input"
              type="text"
              placeholder="Search news, topics, stories..."
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              className="mobile-search-input"
              autoFocus
            />
            {localQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="search-clear-btn"
                title="Clear Search"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </form>
        </div>
      )}

      {/* Editorial Navigation Tabs Bar */}
      <nav className="navbar-editorial-tabs-bar" aria-label="Editorial Sections Navigation">
        <div className="container navbar-tabs-inner">
          <button
            type="button"
            className={`editorial-nav-tab ${currentView === 'feed' ? 'active' : ''}`}
            onClick={onNavigateHome}
          >
            <Home size={14} />
            <span>Home</span>
          </button>

          <button
            type="button"
            className={`editorial-nav-tab ${currentView === 'personalized' ? 'active' : ''}`}
            onClick={onNavigateForYou}
          >
            <Sparkles size={14} className="gold-text" />
            <span>For You</span>
            <span className="tab-pill-badge">Personalized</span>
          </button>

          <button
            type="button"
            className="editorial-nav-tab"
            onClick={onNavigateExplore}
          >
            <Compass size={14} />
            <span>Explore</span>
          </button>

          <button
            type="button"
            className="editorial-nav-tab"
            onClick={onNavigateRegions}
          >
            <MapPin size={14} />
            <span>Regions</span>
          </button>

          <button
            type="button"
            className={`editorial-nav-tab ${currentView === 'saved' ? 'active' : ''}`}
            onClick={() => onViewSaved(true)}
          >
            <Bookmark size={14} />
            <span>Saved</span>
          </button>

          <button
            type="button"
            className="editorial-nav-tab intelligence-tab"
            onClick={() => openIntelligence()}
          >
            <Bot size={14} className="gold-text" />
            <span>InfoBot</span>
          </button>

          <button
            type="button"
            className="editorial-nav-tab"
            onClick={onOpenPreferences}
          >
            <Sliders size={14} />
            <span>Settings</span>
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
