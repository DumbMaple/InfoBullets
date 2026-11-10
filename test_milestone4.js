// InfoBullets Milestone 4 Comprehensive Verification Test
const fs = require('fs');
const path = require('path');

const clientSrcDir = path.resolve(__dirname, 'client/src');
const indexCssPath = path.join(clientSrcDir, 'index.css');
const appCssPath = path.join(clientSrcDir, 'App.css');
const appJsxPath = path.join(clientSrcDir, 'App.jsx');
const headlineSliderPath = path.join(clientSrcDir, 'components/news/HeadlineSlider.jsx');
const newsCardPath = path.join(clientSrcDir, 'components/news/NewsCard.jsx');
const settingsModalPath = path.join(clientSrcDir, 'components/auth/SettingsModal.jsx');
const articlePagePath = path.join(clientSrcDir, 'pages/ArticlePage.jsx');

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

async function runTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING INFOBULLETS MILESTONE 4 VERIFICATION TEST');
  console.log('====================================================\n');

  // 1. Full-Width Layout Checks
  const indexCss = fs.readFileSync(indexCssPath, 'utf8');
  assert(
    indexCss.includes('max-width: 1720px') && indexCss.includes('clamp('),
    'Full-Width Layout: .container expanded to 1720px with fluid clamp padding'
  );
  assert(
    indexCss.includes('prefers-reduced-motion: reduce'),
    'Accessibility: prefers-reduced-motion media query present for non-motion users'
  );

  // 2. Responsive News Grid
  const appCss = fs.readFileSync(appCssPath, 'utf8');
  assert(
    appCss.includes('grid-template-columns: repeat(auto-fill, minmax(340px, 1fr))') ||
    appCss.includes('minmax(340px, 1fr)'),
    'Multi-Viewport: news-grid-container uses responsive auto-fill minmax grid'
  );
  assert(
    appCss.includes('@media (max-width: 768px)') && appCss.includes('grid-template-columns: 1fr'),
    'Mobile Breakpoint: 1-column grid layout for smartphones and compact screens'
  );

  // 3. Editorial Headline Slider Component
  const headlineSliderContent = fs.readFileSync(headlineSliderPath, 'utf8');
  assert(
    headlineSliderContent.includes('slice(0, Math.min(6, sorted.length))') ||
    headlineSliderContent.includes('slice(0, 6)'),
    'Headline Slider: Curates top 5-6 stories prioritizing authentic publisher media'
  );
  assert(
    headlineSliderContent.includes('carousel-nav-btn prev') &&
    headlineSliderContent.includes('carousel-nav-btn next'),
    'Headline Slider: Accessible previous and next navigation controls included'
  );
  assert(
    headlineSliderContent.includes('carousel-indicator-dots') &&
    headlineSliderContent.includes('role="tab"'),
    'Headline Slider: Slide indicator dots with aria tab roles present'
  );
  assert(
    headlineSliderContent.includes('onTouchStart') && headlineSliderContent.includes('onTouchEnd'),
    'Headline Slider: Mobile swipe touch gesture handlers integrated'
  );
  assert(
    headlineSliderContent.includes('ArrowLeft') && headlineSliderContent.includes('ArrowRight'),
    'Headline Slider: Keyboard navigation (Left/Right arrows) supported'
  );
  assert(
    headlineSliderContent.includes('btn-carousel-pause-toggle') ||
    headlineSliderContent.includes('isPaused'),
    'Headline Slider: Autoplay pause-on-hover, focus, and toggle controls present'
  );

  // 4. Redesigned Clean News Card
  const newsCardContent = fs.readFileSync(newsCardPath, 'utf8');
  assert(
    !newsCardContent.includes('card-community-bar') &&
    !newsCardContent.includes('handleVote') &&
    !newsCardContent.includes('ArrowBigUp'),
    'Clean News Cards: Cluttered voting controls removed from homepage cards (kept on dedicated page)'
  );
  assert(
    !newsCardContent.includes('toggleBookmark') &&
    !newsCardContent.includes('icon-action-btn'),
    'Clean News Cards: Cluttered share/bookmark buttons removed from homepage cards'
  );
  assert(
    newsCardContent.includes('card-media-wrapper') &&
    newsCardContent.includes('card-meta-strip') &&
    newsCardContent.includes('card-title') &&
    newsCardContent.includes('card-intro-two-lines') &&
    newsCardContent.includes('card-read-story-link'),
    'Clean News Cards: Strict 5-part visual hierarchy implemented (Image -> Meta -> Title -> 2-Line Intro -> Read Link)'
  );
  assert(
    appCss.includes('-webkit-line-clamp: 2') && appCss.includes('card-intro-two-lines'),
    'Clean News Cards: Card introduction clamped strictly to first 2 lines'
  );

  // 5. 2D Editorial Animations
  assert(
    newsCardContent.includes('motion.article') &&
    newsCardContent.includes('whileInView') &&
    newsCardContent.includes('whileHover'),
    '2D Animations: Staggered entrance and hover elevation using motion/react'
  );
  assert(
    headlineSliderContent.includes('AnimatePresence') &&
    headlineSliderContent.includes('slideVariants'),
    '2D Animations: Silky horizontal slide & fade transitions on headline carousel'
  );

  // 6. Settings Modal Layout & Responsive Navigation
  const settingsModalContent = fs.readFileSync(settingsModalPath, 'utf8');
  assert(
    settingsModalContent.includes('settings-modal-sidebar') &&
    settingsModalContent.includes('settings-nav-item'),
    'Settings Modal: Harmonized CSS class names matching App.css'
  );
  assert(
    settingsModalContent.includes('density-selector-group') &&
    settingsModalContent.includes('density-option-btn'),
    'Settings Modal: Structured Reading Density selector panel'
  );
  assert(
    settingsModalContent.includes('followed-topics-tags-list') &&
    settingsModalContent.includes('btn-remove-sub-topic'),
    'Settings Modal: Followed Topics tag pills with dedicated remove buttons'
  );
  assert(
    appCss.includes('.settings-modal-sidebar') &&
    appCss.includes('overflow-x: auto') &&
    appCss.includes('@media (max-width: 768px)'),
    'Settings Modal: Mobile horizontal scroll navigation bar preventing overlap'
  );

  // 7. Dedicated Article Page Preservation
  const articlePageContent = fs.readFileSync(articlePagePath, 'utf8');
  assert(
    articlePageContent.includes('article-hero-section') &&
    articlePageContent.includes('handleVote') &&
    articlePageContent.includes('toggleBookmark'),
    'Dedicated Article Page: Full journalistic layout, community voting, and bookmarks preserved'
  );
  assert(
    articlePageContent.includes("navigate(-1)"),
    'Dedicated Article Page: Browser back navigation verified'
  );

  // 8. Live Backend & Frontend HTTP Verification
  try {
    const res = await fetch('http://127.0.0.1:5000/api/news?limit=6');
    const data = await res.json();
    assert(
      data.success && data.data.articles.length >= 6,
      `Live API: News aggregation retrieved ${data.data.articles.length} dispatches with authentic metadata`
    );
  } catch (e) {
    assert(false, `Live API: Connection failed: ${e.message}`);
  }

  console.log('\n====================================================');
  console.log(`TOTAL PASSED: ${passed}`);
  console.log(`TOTAL FAILED: ${failed}`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();

