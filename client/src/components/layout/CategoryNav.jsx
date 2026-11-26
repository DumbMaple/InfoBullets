import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Cpu, 
  Code, 
  TrendingUp, 
  Atom, 
  Globe, 
  Trophy, 
  RefreshCw, 
  Landmark, 
  Rocket, 
  Leaf, 
  HeartPulse, 
  GraduationCap, 
  BookOpen, 
  Tv, 
  Film, 
  Star, 
  Music, 
  Headphones, 
  Gamepad2, 
  Flame, 
  MapPin, 
  Building2, 
  Newspaper, 
  Compass, 
  Compass as ExploreIcon
} from 'lucide-react';
import { useNews } from '../../context/NewsContext';

const ICON_MAP = {
  Sparkles,
  Globe,
  Landmark,
  TrendingUp,
  Code,
  Cpu,
  Atom,
  Rocket,
  Leaf,
  HeartPulse,
  GraduationCap,
  BookOpen,
  Trophy,
  Tv,
  Film,
  Star,
  Music,
  Headphones,
  Gamepad2,
  Flame,
  MapPin,
  Building2,
  Newspaper,
  Compass
};

const CATEGORY_GROUPS = [
  { id: 'all', label: 'All Beats' },
  { id: 'general', label: 'General' },
  { id: 'entertainment', label: 'Entertainment' },
  { id: 'regional', label: 'Regional' }
];

export const CategoryNav = ({ isLoading, onRefresh, onOpenTopicDiscovery }) => {
  const { categories, activeCategory, setActiveCategory, searchQuery } = useNews();
  const [selectedGroup, setSelectedGroup] = useState('all');
  const scrollContainerRef = useRef(null);

  // Auto-scroll active category into visible view smoothly
  useEffect(() => {
    if (scrollContainerRef.current && activeCategory) {
      const activeElement = scrollContainerRef.current.querySelector(`#category-tab-${activeCategory}`);
      if (activeElement) {
        activeElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        });
      }
    }
  }, [activeCategory]);

  const visibleCategories = categories.filter((cat) => {
    if (selectedGroup === 'all') return true;
    return cat.group === selectedGroup;
  });

  return (
    <nav className="category-nav-wrapper" aria-label="Topic Categories">
      <div className="container category-nav-inner">
        {/* Toolbar: Category Groups on Left, Utility Actions on Right */}
        <div className="category-nav-toolbar">
          {/* Category Group Selector Tabs */}
          <div className="category-group-tabs">
            {CATEGORY_GROUPS.map((grp) => {
              const isGroupActive = selectedGroup === grp.id;
              return (
                <button
                  key={grp.id}
                  type="button"
                  className={`category-group-btn ${isGroupActive ? 'active' : ''}`}
                  onClick={() => setSelectedGroup(grp.id)}
                >
                  <span>{grp.label}</span>
                </button>
              );
            })}
          </div>

          {/* Action Buttons: Topic Discovery & Refresh */}
          <div className="category-nav-actions">
            {onOpenTopicDiscovery && (
              <button
                type="button"
                className="btn-discover-topics"
                id="discover-topics-btn"
                onClick={onOpenTopicDiscovery}
                title="Explore and follow topics"
              >
                <ExploreIcon size={13} />
                <span className="discover-topics-label">Explore</span>
              </button>
            )}

            <button
              type="button"
              id="feed-refresh-btn"
              className={`feed-refresh-btn ${isLoading ? 'spinning' : ''}`}
              onClick={onRefresh}
              title="Refresh Feed"
              disabled={isLoading}
              aria-label="Refresh Feed"
            >
              <RefreshCw size={13} className={isLoading ? 'spin-icon' : ''} />
              <span className="refresh-label">Refresh</span>
            </button>
          </div>
        </div>

        {/* Categories Horizontal Scroll Strip (Full-width on mobile with zero clipping) */}
        <div className="category-scroll-container" ref={scrollContainerRef}>
          {visibleCategories.map((cat) => {
            const IconComponent = ICON_MAP[cat.icon] || Sparkles;
            const isActive = activeCategory === cat.id && !searchQuery;

            return (
              <button
                key={cat.id}
                type="button"
                id={`category-tab-${cat.id}`}
                className={`category-pill ${isActive ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
                aria-pressed={isActive}
              >
                <IconComponent size={13} className="category-pill-icon" aria-hidden="true" />
                <span className="category-pill-text">{cat.label}</span>
                {isActive && <span className="active-pill-indicator" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default CategoryNav;
