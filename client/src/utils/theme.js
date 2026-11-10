/**
 * InfoBullets Theme Utility
 * Supports three distinct, fully functional editorial themes:
 * 1. Obsidian (Default): Deep pitch black, warm cream serif typography, champagne gold accents
 * 2. Ivory: Warm cream backgrounds, dark charcoal text, muted newspaper gold
 * 3. Midnight: Deep midnight navy, soft lavender & silver accents, high-contrast typography
 */

export const THEMES = {
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian',
    label: 'Theme 1 — Obsidian (Default)',
    subtitle: 'Deep pitch black, warm cream serif typography, champagne gold accents',
    mode: 'dark',
    primaryBg: '#070707',
    cardBg: '#111111',
    textColor: '#FAF7F0',
    accentColor: '#D4AF37',
    swatches: ['#070707', '#111111', '#FAF7F0', '#EFECE6', '#D4AF37']
  },
  ivory: {
    id: 'ivory',
    name: 'Ivory',
    label: 'Theme 2 — Ivory',
    subtitle: 'Warm cream backgrounds, dark charcoal text, muted newspaper gold',
    mode: 'light',
    primaryBg: '#FBF8F1',
    cardBg: '#FFFFFF',
    textColor: '#1C1A17',
    accentColor: '#9E7B35',
    swatches: ['#FBF8F1', '#FFFFFF', '#1C1A17', '#35322D', '#9E7B35']
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    label: 'Theme 3 — Midnight',
    subtitle: 'Deep midnight navy, soft lavender & silver accents, high-contrast typography',
    mode: 'dark',
    primaryBg: '#070B14',
    cardBg: '#0D1527',
    textColor: '#F8FAFC',
    accentColor: '#93A3DB',
    swatches: ['#070B14', '#0D1527', '#F8FAFC', '#E2E8F0', '#93A3DB']
  }
};

export const getSavedTheme = () => {
  try {
    const saved = localStorage.getItem('infobullets_theme');
    if (saved && THEMES[saved]) return saved;
  } catch {}
  return 'obsidian';
};

export const applyTheme = (themeId = 'obsidian') => {
  const validTheme = THEMES[themeId] ? themeId : 'obsidian';
  document.documentElement.setAttribute('data-theme', validTheme);
  document.documentElement.setAttribute('data-theme-mode', THEMES[validTheme].mode);
  document.body.className = `theme-${validTheme}`;
  try {
    localStorage.setItem('infobullets_theme', validTheme);
  } catch {}
  return THEMES[validTheme];
};
