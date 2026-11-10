const fs = require('fs');

let css = fs.readFileSync('client/src/App.css', 'utf8');

css = css.replace(
  /\.drawer-modal-box\s*\{([\s\S]*?)background:\s*#070707;/g,
  `.drawer-modal-box {$1background: var(--bg-card);`
);

css = css.replace(
  /\.settings-row\s*\{([\s\S]*?)background:\s*#121212;/g,
  `.settings-row {$1background: var(--bg-canvas-subtle);`
);

css = css.replace(
  /\.bullet-summary-box\s*\{([\s\S]*?)background:\s*#121212;/g,
  `.bullet-summary-box {$1background: var(--bg-canvas-subtle);`
);

css = css.replace(
  /\.article-image-caption\s*\{([\s\S]*?)background:\s*#0d0d0d;/g,
  `.article-image-caption {$1background: var(--bg-canvas-subtle);`
);

css = css.replace(
  /\.topic-search-input-wrapper\s*\{([\s\S]*?)background:\s*#161616;/g,
  `.topic-search-input-wrapper {$1background: var(--bg-input);`
);

css = css.replace(
  /\.group-tab-btn\s*\{([\s\S]*?)background:\s*#141414;/g,
  `.group-tab-btn {$1background: var(--bg-surface);`
);

fs.writeFileSync('client/src/App.css', css, 'utf8');
console.log('App.css second batch updated.');

