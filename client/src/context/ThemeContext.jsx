import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const ThemeContext = createContext(null);

export const THEMES = {
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian',
    label: 'Theme 1 — Obsidian (Default)',
    subtitle: 'Deep pitch black, warm cream serif typography, champagne gold accents',
    primaryBg: '#070707',
    cardBg: '#111111',
    textColor: '#FAF7F0',
    accentColor: '#D4AF37'
  },
  ivory: {
    id: 'ivory',
    name: 'Ivory',
    label: 'Theme 2 — Ivory',
    subtitle: 'Warm cream backgrounds, dark charcoal text, muted newspaper gold',
    primaryBg: '#FBF8F1',
    cardBg: '#FFFFFF',
    textColor: '#1C1A17',
    accentColor: '#9E7B35'
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    label: 'Theme 3 — Midnight',
    subtitle: 'Deep midnight navy, soft lavender & silver accents, high-contrast typography',
    primaryBg: '#070B14',
    cardBg: '#0D1527',
    textColor: '#F8FAFC',
    accentColor: '#93A3DB'
  }
};

export const ThemeProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [theme, setThemeState] = useState(() => {
    // 1. Check local storage
    const saved = localStorage.getItem('infobullets_theme');
    if (saved && THEMES[saved]) return saved;
    return 'obsidian';
  });

  const applyThemeToDOM = useCallback((themeId) => {
    const validTheme = THEMES[themeId] ? themeId : 'obsidian';
    document.documentElement.setAttribute('data-theme', validTheme);
    document.body.className = `theme-${validTheme}`;
  }, []);

  // When user logs in or profile preferences update, restore saved account theme
  useEffect(() => {
    if (isAuthenticated && user?.preferences?.theme && THEMES[user.preferences.theme]) {
      const userTheme = user.preferences.theme;
      setThemeState(userTheme);
      applyThemeToDOM(userTheme);
      localStorage.setItem('infobullets_theme', userTheme);
    } else {
      const saved = localStorage.getItem('infobullets_theme') || 'obsidian';
      applyThemeToDOM(saved);
    }
  }, [isAuthenticated, user?.preferences?.theme, applyThemeToDOM]);

  const setTheme = useCallback(async (newTheme) => {
    if (!THEMES[newTheme]) return;

    setThemeState(newTheme);
    applyThemeToDOM(newTheme);
    localStorage.setItem('infobullets_theme', newTheme);

    // If authenticated, persist to user account profile
    if (isAuthenticated) {
      try {
        await api.put('/auth/theme', { theme: newTheme });
      } catch (err) {
        console.warn('Could not persist theme to server profile:', err.message);
      }
    }
  }, [isAuthenticated, applyThemeToDOM]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;

