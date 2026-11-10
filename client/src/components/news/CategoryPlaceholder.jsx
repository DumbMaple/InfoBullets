import React from 'react';
import { 
  Sparkles, 
  Cpu, 
  Code, 
  TrendingUp, 
  Atom, 
  Globe, 
  Trophy,
  Newspaper
} from 'lucide-react';

const CATEGORY_META = {
  ai: {
    label: 'Artificial Intelligence',
    tag: 'NEURAL INTELLIGENCE',
    icon: Cpu
  },
  technology: {
    label: 'Technology',
    tag: 'SYSTEMS ARCHITECTURE',
    icon: Code
  },
  business: {
    label: 'Business & Markets',
    tag: 'MARKETS & CAPITAL',
    icon: TrendingUp
  },
  science: {
    label: 'Science & Space',
    tag: 'DEEP DISCOVERY',
    icon: Atom
  },
  world: {
    label: 'World News',
    tag: 'GLOBAL AFFAIRS',
    icon: Globe
  },
  sports: {
    label: 'Sports',
    tag: 'ATHLETIC REPORT',
    icon: Trophy
  },
  general: {
    label: 'Breaking Wire',
    tag: 'EDITORIAL DISPATCH',
    icon: Newspaper
  }
};

export const CategoryPlaceholder = ({ category = 'general', title = '', size = 'card' }) => {
  const normalizedKey = (category || 'general').toLowerCase();
  const meta = CATEGORY_META[normalizedKey] || CATEGORY_META.general;
  const Icon = meta.icon;

  return (
    <div className={`category-placeholder-plate ${size}`} aria-hidden="true">
      <svg className="placeholder-pattern-svg" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={`grid-pattern-${size}`} width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="14" cy="14" r="1" fill="#FAF7F0" fillOpacity="0.08" />
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#FAF7F0" strokeWidth="0.5" strokeOpacity="0.05" />
          </pattern>
          <linearGradient id={`grad-plate-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#141414" />
            <stop offset="50%" stopColor="#0c0c0c" />
            <stop offset="100%" stopColor="#050505" />
          </linearGradient>
        </defs>

        <rect width="100%" height="100%" fill={`url(#grad-plate-${size})`} />
        <rect width="100%" height="100%" fill={`url(#grid-pattern-${size})`} />

        {/* Subtle Geometric Editorial Rings */}
        <circle cx="85%" cy="20%" r="90" fill="none" stroke="#D4AF37" strokeWidth="0.75" strokeOpacity="0.12" strokeDasharray="3 4" />
        <circle cx="85%" cy="20%" r="140" fill="none" stroke="#FAF7F0" strokeWidth="0.75" strokeOpacity="0.06" />
        <line x1="0" y1="100%" x2="40%" y2="0" stroke="#FAF7F0" strokeWidth="0.5" strokeOpacity="0.06" />
      </svg>

      {/* Foreground Content */}
      <div className="placeholder-content-box">
        <div className="placeholder-top-row">
          <span className="placeholder-brand-seal">INFOBULLETS EDITORIAL</span>
          <div className="placeholder-icon-pill">
            <Icon size={size === 'featured' ? 22 : 16} />
          </div>
        </div>

        <div className="placeholder-center-row">
          <span className="placeholder-category-tag">{meta.tag}</span>
          <span className="placeholder-category-label">{meta.label}</span>
        </div>

        <div className="placeholder-bottom-row">
          <div className="placeholder-crest-bars">
            <span className="bar" />
            <span className="bar" />
            <span className="bar" />
          </div>
          <span className="placeholder-caption">ACCURACY &bull; ATTRIBUTION &bull; LIVE</span>
        </div>
      </div>
    </div>
  );
};
