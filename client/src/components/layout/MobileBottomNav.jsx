import React from 'react';
import { 
  Home, 
  Sparkles, 
  Bookmark, 
  Sliders, 
  Bot, 
  MapPin, 
  User 
} from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { useAuth } from '../../context/AuthContext';
import { useIntelligence } from '../../context/IntelligenceContext';

export const MobileBottomNav = ({ 
  currentView, 
  onNavigateHome, 
  onNavigateForYou, 
  onNavigateSaved, 
  onOpenProfileDrawer 
}) => {
  const { savedArticles } = useNews();
  const { user, isAuthenticated } = useAuth();
  const { openIntelligence } = useIntelligence();

  return (
    <nav className="mobile-bottom-nav-bar" aria-label="Mobile Navigation">
      {/* 1. Home Feed */}
      <button
        type="button"
        className={`mobile-nav-btn ${currentView === 'feed' ? 'active' : ''}`}
        onClick={onNavigateHome}
      >
        <Home size={20} />
        <span>Home</span>
      </button>

      {/* 2. For You (Personalized) */}
      <button
        type="button"
        className={`mobile-nav-btn ${currentView === 'personalized' ? 'active' : ''}`}
        onClick={onNavigateForYou}
      >
        <Sparkles size={20} className="gold-text" />
        <span>For You</span>
      </button>

      {/* 3. InfoBot AI (Center Floating Button) */}
      <button
        type="button"
        className="mobile-nav-intel-btn"
        onClick={() => openIntelligence()}
        title="Open InfoBot"
        aria-label="Open InfoBot AI Companion"
      >
        <div className="mobile-intel-icon-ring">
          <Bot size={22} className="gold-text" />
        </div>
        <span className="mobile-intel-label">InfoBot</span>
      </button>

      {/* 4. Saved Stories */}
      <button
        type="button"
        className={`mobile-nav-btn ${currentView === 'saved' ? 'active' : ''}`}
        onClick={onNavigateSaved}
      >
        <div className="relative-badge-wrapper">
          <Bookmark size={20} />
          {savedArticles.length > 0 && (
            <span className="mobile-nav-badge">{savedArticles.length}</span>
          )}
        </div>
        <span>Saved</span>
      </button>

      {/* 5. Profile & Settings */}
      <button
        type="button"
        className="mobile-nav-btn"
        onClick={onOpenProfileDrawer}
      >
        {isAuthenticated ? (
          <div className="mobile-nav-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
        ) : (
          <User size={20} />
        )}
        <span>Menu</span>
      </button>
    </nav>
  );
};

export default MobileBottomNav;

