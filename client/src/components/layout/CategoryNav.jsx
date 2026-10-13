import React from 'react';
import { 
  Sparkles, 
  Cpu, 
  Code, 
  TrendingUp, 
  Atom, 
  Globe, 
  Trophy,
  RefreshCw
} from 'lucide-react';
import { useNews } from '../../context/NewsContext';

const ICON_MAP = {
  Sparkles: Sparkles,
  Cpu: Cpu,
  Code: Code,
  TrendingUp: TrendingUp,
  Atom: Atom,
  Globe: Globe,
  Trophy: Trophy
};

export const CategoryNav = ({ isLoading, onRefresh }) => {
  const { categories, activeCategory, setActiveCategory, searchQuery } = useNews();

  return (
    <nav className="category-nav-wrapper">
      <div className="container category-nav-inner">
        <div className="category-scroll-container">
          {categories.map((cat) => {
            const IconComponent = ICON_MAP[cat.icon] || Sparkles;
            const isActive = activeCategory === cat.id && !searchQuery;

            return (
              <button
                key={cat.id}
                id={`category-tab-${cat.id}`}
                className={`category-pill ${isActive ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <IconComponent size={15} className="category-pill-icon" />
                <span className="category-pill-text">{cat.label}</span>
                {isActive && <span className="active-pill-glow"></span>}
              </button>
            );
          })}
        </div>

        {/* Quick Refresh Button */}
        <button
          id="feed-refresh-btn"
          className={`feed-refresh-btn ${isLoading ? 'spinning' : ''}`}
          onClick={onRefresh}
          title="Refresh Feed"
          disabled={isLoading}
        >
          <RefreshCw size={15} />
          <span className="refresh-label">Refresh</span>
        </button>
      </div>
    </nav>
  );
};
