const fs = require('fs');

let css = fs.readFileSync('client/src/App.css', 'utf8');

// 1. Fix .search-input-wrapper:focus-within
css = css.replace(
  /\.search-input-wrapper:focus-within\s*\{\s*border-color:\s*var\(--color-warm-taupe\);\s*background:\s*#111111;/g,
  `.search-input-wrapper:focus-within {\n  border-color: var(--accent-primary);\n  background: var(--bg-card);`
);

// 2. Fix .profile-drawer-panel
css = css.replace(
  /\.profile-drawer-panel\s*\{\s*width:\s*100%;\s*max-width:\s*380px;\s*height:\s*100vh;\s*background:\s*#070707;/g,
  `.profile-drawer-panel {\n  width: 100%;\n  max-width: 380px;\n  height: 100vh;\n  background: var(--bg-canvas);`
);

// 3. Fix .drawer-header-strip
css = css.replace(
  /\.drawer-header-strip\s*\{([\s\S]*?)background:\s*#0b0b0b;/g,
  `.drawer-header-strip {$1background: var(--bg-canvas-subtle);`
);

// 4. Fix .drawer-brand-monogram
css = css.replace(
  /\.drawer-brand-monogram\s*\{([\s\S]*?)background:\s*#141414;/g,
  `.drawer-brand-monogram {$1background: var(--bg-surface);`
);

// 5. Fix .drawer-profile-section
css = css.replace(
  /\.drawer-profile-section\s*\{([\s\S]*?)background:\s*#0d0d0d;/g,
  `.drawer-profile-section {$1background: var(--bg-canvas-subtle);`
);

// 6. Fix .drawer-footer-strip
css = css.replace(
  /\.drawer-footer-strip\s*\{([\s\S]*?)background:\s*#0a0a0a;/g,
  `.drawer-footer-strip {$1background: var(--bg-canvas-subtle);`
);

// 7. Fix .news-card
css = css.replace(
  /\.news-card\s*\{([\s\S]*?)background:\s*#0d0d0d;/g,
  `.news-card {$1background: var(--bg-card);`
);

css = css.replace(
  /\.news-card:hover\s*\{([\s\S]*?)background:\s*#131313;/g,
  `.news-card:hover {$1background: var(--bg-card-hover);`
);

css = css.replace(
  /\.card-media-wrapper\s*\{([\s\S]*?)background:\s*#080808;/g,
  `.card-media-wrapper {$1background: var(--bg-canvas-subtle);`
);

// 8. Fix .auth-modal
css = css.replace(
  /\.auth-modal\s*\{([\s\S]*?)background:\s*#121212;/g,
  `.auth-modal {$1background: var(--bg-card);`
);

// 9. Fix skeletons
css = css.replace(
  /\.featured-skeleton\s*\{([\s\S]*?)background:\s*#121212;/g,
  `.featured-skeleton {$1background: var(--bg-card);`
);

css = css.replace(
  /\.card-skeleton\s*\{([\s\S]*?)background:\s*#121212;/g,
  `.card-skeleton {$1background: var(--bg-card);`
);

// 10. Fix .empty-state-wrapper
css = css.replace(
  /\.empty-state-wrapper\s*\{([\s\S]*?)background:\s*#121212;/g,
  `.empty-state-wrapper {$1background: var(--bg-card);`
);

// 11. Fix .settings-modal-window and header and body
css = css.replace(
  /\.settings-modal-window\s*\{([\s\S]*?)background:\s*#090909;/g,
  `.settings-modal-window {$1background: var(--bg-canvas);`
);

css = css.replace(
  /\.settings-modal-header\s*\{([\s\S]*?)background:\s*#0d0d0d;/g,
  `.settings-modal-header {$1background: var(--bg-canvas-subtle);`
);

css = css.replace(
  /\.settings-modal-body\s*\{([\s\S]*?)background:\s*#090909;/g,
  `.settings-modal-body {$1background: var(--bg-canvas);`
);

css = css.replace(
  /\.settings-modal-sidebar\s*\{([\s\S]*?)background:\s*#0c0c0c;/g,
  `.settings-modal-sidebar {$1background: var(--bg-canvas-subtle);`
);

// 12. Fix topic discovery card and editorial theme status card
css = css.replace(
  /\.topic-discovery-card\s*\{([\s\S]*?)background:\s*#121212;/g,
  `.topic-discovery-card {$1background: var(--bg-card);`
);

css = css.replace(
  /\.topic-discovery-card:hover\s*\{([\s\S]*?)background:\s*#161616;/g,
  `.topic-discovery-card:hover {$1background: var(--bg-card-hover);`
);

css = css.replace(
  /\.editorial-theme-status-card\s*\{([\s\S]*?)background:\s*#121212;/g,
  `.editorial-theme-status-card {$1background: var(--bg-card);`
);

fs.writeFileSync('client/src/App.css', css, 'utf8');
console.log('App.css successfully updated.');

