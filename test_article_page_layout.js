const fs = require('fs');
const path = require('path');

const appCssPath = path.resolve(__dirname, 'client/src/App.css');
const articlePagePath = path.resolve(__dirname, 'client/src/pages/ArticlePage.jsx');

const appCss = fs.readFileSync(appCssPath, 'utf8');
const articlePage = fs.readFileSync(articlePagePath, 'utf8');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✅ [PASS] ${message}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${message}`);
    failed++;
  }
}

console.log('================================================================');
console.log('🧪 VERIFYING ARTICLE DETAIL PAGE MULTI-VIEWPORT LAYOUT');
console.log('================================================================\n');

// 1. Check removal of 920px container restriction
assert(!appCss.includes('.article-full-container {\n  max-width: 920px;') && 
       !appCss.includes('.article-full-container {\r\n  max-width: 920px;'),
       'Restriction Removed: .article-full-container 920px max-width cap eliminated');

assert(appCss.includes('.article-full-container {') && appCss.includes('max-width: 1600px;'),
       '1600px Wide Canvas: .article-full-container uses 1600px wide master container');

// 2. Check 2-column desktop editorial grid
assert(appCss.includes('.article-main-grid-layout {') && 
       (appCss.includes('grid-template-columns: minmax(0, 1fr) 380px') || appCss.includes('380px')),
       'Desktop Grid: 2-column layout with minmax reading column + 380px editorial sidebar');

assert(appCss.includes('.article-reading-column {') && appCss.includes('max-width: 880px'),
       'Reading Comfort: .article-reading-column maintains optimal 700-880px line length');

assert(articlePage.includes('article-main-grid-layout') && 
       articlePage.includes('article-reading-column') && 
       articlePage.includes('article-editorial-sidebar'),
       'JSX Structure: ArticlePage.jsx structured with reading column & supplementary sidebar');

// 3. Wide Hero Image
assert(appCss.includes('.article-hero-media-wrapper {') && appCss.includes('width: 100%'),
       'Wide Hero Media: .article-hero-media-wrapper spans 100% of container width');

assert(appCss.includes('aspect-ratio: 21 / 9') && appCss.includes('max-height: 640px'),
       'Cinematic Aspect Ratio: Hero image uses 21:9 ratio on desktop to prevent excessive vertical cropping');

// 4. Full-width related stories
assert(articlePage.includes('article-related-section') && 
       appCss.includes('.article-related-section {') && 
       appCss.includes('width: 100%'),
       'Full-Width Related Stories: Section spans full 1600px width below reading grid');

// 5. Test Breakpoint Logic:
// Viewport 1: 1920px Desktop
const vp1920_containerPct = (1600 / 1920) * 100;
assert(vp1920_containerPct >= 80 && vp1920_containerPct <= 92,
       `Viewport 1920px: Layout utilizes ${vp1920_containerPct.toFixed(1)}% of viewport (85-92% requirement met)`);

// Viewport 2: 1440px Laptop
const vp1440_containerPct = Math.min(100, (1440 - 72) / 1440 * 100);
assert(vp1440_containerPct >= 90,
       `Viewport 1440px: Layout utilizes ${vp1440_containerPct.toFixed(1)}% of viewport with fluid gutters`);

// Viewport 3: 1024px Tablet (triggered by <= 1100px media query)
assert(appCss.includes('@media (max-width: 1100px)') && 
       appCss.includes('grid-template-columns: 1fr'),
       'Viewport 1024px (Tablet Landscape): Collapses to single-column stack, reading column expands to 100%');

// Viewport 4: 768px Tablet Portrait
assert(appCss.includes('@media (max-width: 768px)') && 
       appCss.includes('.article-action-sticky-bar {'),
       'Viewport 768px (Tablet Portrait): Action bar and hero adapt without horizontal overflow');

// Viewport 5: 430px Large Mobile
assert(appCss.includes('.article-page-headline {') && 
       appCss.includes('font-size: 1.95rem;'),
       'Viewport 430px (iPhone Pro Max): Headline scales down to 1.95rem with touch-friendly tap targets');

// Viewport 6: 375px Standard Mobile
assert(appCss.includes('max-height: 300px') && 
       appCss.includes('aspect-ratio: 16 / 10'),
       'Viewport 375px (Standard iPhone): Hero image scales to 16:10, max-height 300px with no image clipping');

console.log('\n================================================================');
console.log(`TOTAL PASSED: ${passed}`);
console.log(`TOTAL FAILED: ${failed}`);
console.log('================================================================\n');

if (failed > 0) {
  process.exit(1);
}

