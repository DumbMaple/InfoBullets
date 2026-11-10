import React, { useState } from 'react';
import { 
  X, 
  Search, 
  Sparkles, 
  Bell, 
  BellRing, 
  Check, 
  Globe, 
  Film, 
  MapPin, 
  Layers
} from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { useAuth } from '../../context/AuthContext';

export const TopicDiscoveryModal = ({ isOpen, onClose }) => {
  const { categories, isTopicFollowed, followTopic, unfollowTopic, setActiveCategory } = useNews();
  const { isAuthenticated, openAuthModal } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState('all'); // 'all' | 'general' | 'entertainment' | 'regional'
  const [toastMessage, setToastMessage] = useState(null);

  if (!isOpen) return null;

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const filteredCategories = categories.filter((cat) => {
    if (cat.id === 'all') return false; // skip the 'All Stories' meta category
    const matchesGroup = activeGroup === 'all' || cat.group === activeGroup;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      cat.label.toLowerCase().includes(q) || 
      cat.id.toLowerCase().includes(q) || 
      (cat.description && cat.description.toLowerCase().includes(q));
    return matchesGroup && matchesSearch;
  });

  const handleToggleFollow = async (cat) => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    const isFollowed = isTopicFollowed(cat.id);
    if (isFollowed) {
      await unfollowTopic(cat.id);
      showToast(`Unfollowed #${cat.label}`);
    } else {
      await followTopic({
        topicId: cat.id,
        topicLabel: cat.label,
        category: cat.id
      });
      showToast(`✓ Following #${cat.label}`);
    }
  };

  const handleSelectBeat = (catId) => {
    setActiveCategory(catId);
    onClose();
  };

  return (
    <div 
      className="topic-modal-backdrop" 
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Discover & Follow Topics"
    >
      <div 
        className="topic-modal-window editorial-card" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="topic-modal-header">
          <div className="topic-modal-title-group">
            <Sparkles size={20} className="sparkle-gold" />
            <h2 className="topic-modal-title">Topic Discovery & Beats</h2>
          </div>
          <button 
            type="button" 
            className="topic-modal-close-btn"
            onClick={onClose}
            aria-label="Close topic discovery"
          >
            <X size={18} />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="topic-modal-search-row">
          <div className="topic-search-input-wrapper">
            <Search size={16} className="topic-search-icon" />
            <input
              type="text"
              placeholder="Search beats (e.g. AI, Space, Tech, Cinema, Markets)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="topic-search-input"
              autoFocus
            />
            {searchQuery && (
              <button 
                type="button" 
                className="topic-search-clear"
                onClick={() => setSearchQuery('')}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Group Filter Tabs */}
          <div className="topic-group-tabs">
            <button
              type="button"
              className={`group-tab-btn ${activeGroup === 'all' ? 'active' : ''}`}
              onClick={() => setActiveGroup('all')}
            >
              All Beats
            </button>
            <button
              type="button"
              className={`group-tab-btn ${activeGroup === 'general' ? 'active' : ''}`}
              onClick={() => setActiveGroup('general')}
            >
              General
            </button>
            <button
              type="button"
              className={`group-tab-btn ${activeGroup === 'entertainment' ? 'active' : ''}`}
              onClick={() => setActiveGroup('entertainment')}
            >
              Entertainment
            </button>
            <button
              type="button"
              className={`group-tab-btn ${activeGroup === 'regional' ? 'active' : ''}`}
              onClick={() => setActiveGroup('regional')}
            >
              Regional
            </button>
          </div>
        </div>

        {toastMessage && (
          <div className="topic-discovery-toast" role="alert">
            <Check size={14} />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Topics List Grid */}
        <div className="topic-cards-scroll-grid">
          {filteredCategories.length === 0 ? (
            <div className="topic-empty-state">
              <p>No topics match your search query "{searchQuery}".</p>
            </div>
          ) : (
            filteredCategories.map((cat) => {
              const isFollowed = isTopicFollowed(cat.id);
              return (
                <div key={cat.id} className="topic-discovery-card editorial-card">
                  <div className="topic-card-body">
                    <div className="topic-card-top">
                      <span className="topic-group-tag">{cat.group?.toUpperCase()}</span>
                      <button
                        type="button"
                        className={`btn-topic-action ${isFollowed ? 'following' : 'follow'}`}
                        onClick={() => handleToggleFollow(cat)}
                        title={isFollowed ? 'Unfollow topic' : 'Follow topic updates'}
                      >
                        {isFollowed ? (
                          <>
                            <BellRing size={13} />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <Bell size={13} />
                            <span>Follow</span>
                          </>
                        )}
                      </button>
                    </div>

                    <h4 
                      className="topic-card-label"
                      onClick={() => handleSelectBeat(cat.id)}
                      role="button"
                      title={`Filter feed by ${cat.label}`}
                    >
                      {cat.label}
                    </h4>

                    <p className="topic-card-desc">
                      {cat.description || 'Continuous editorial coverage and intelligence updates.'}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

