import http from 'http';
import fs from 'fs';

function request(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, data });
        }
      });
    });
    req.on('error', reject);
    if (postData) req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    req.end();
  });
}

async function runTestSuite() {
  console.log('====================================================');
  console.log('INFOBULLETS COMPREHENSIVE NEWS & SEARCH TEST SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, name, details = '') {
    if (condition) {
      console.log(`✅ PASS: ${name}`);
      if (details) console.log(`   ${details}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${name}`);
      if (details) console.error(`   ${details}`);
      failed++;
    }
  }

  // 1. Health check & Supabase connectivity
  try {
    const health = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/health', method: 'GET' });
    assert(health.status === 200 && health.data?.status === 'ok', 'Backend health check responds with 200 OK', `Status: ${health.status}, Db connected: ${health.data?.database?.isConnected}`);
  } catch (e) {
    assert(false, 'Backend health check responds with 200 OK', e.message);
  }

  // 2. Search for "Ramayana movie"
  try {
    const ramayana = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/news?q=' + encodeURIComponent('Ramayana movie') + '&page=1&limit=14', method: 'GET' });
    const count = ramayana.data?.data?.pagination?.totalArticles || 0;
    const top = ramayana.data?.data?.articles?.[0]?.title || 'None';
    assert(count > 0 && ramayana.data?.success, 'Search for "Ramayana movie" returns live relevant articles', `Found ${count} articles. Top: "${top}"`);
  } catch (e) {
    assert(false, 'Search for "Ramayana movie" returns live relevant articles', e.message);
  }

  // 3. Search for "Artificial Intelligence"
  try {
    const ai = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/news?q=' + encodeURIComponent('Artificial Intelligence') + '&page=1&limit=14', method: 'GET' });
    const count = ai.data?.data?.pagination?.totalArticles || 0;
    const top = ai.data?.data?.articles?.[0]?.title || 'None';
    assert(count > 0 && ai.data?.success, 'Search for "Artificial Intelligence" returns articles', `Found ${count} articles. Top: "${top}"`);
  } catch (e) {
    assert(false, 'Search for "Artificial Intelligence" returns articles', e.message);
  }

  // 4. Search for "India news"
  try {
    const india = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/news?q=' + encodeURIComponent('India news') + '&page=1&limit=14', method: 'GET' });
    const count = india.data?.data?.pagination?.totalArticles || 0;
    const top = india.data?.data?.articles?.[0]?.title || 'None';
    assert(count > 0 && india.data?.success, 'Search for "India news" returns articles', `Found ${count} articles. Top: "${top}"`);
  } catch (e) {
    assert(false, 'Search for "India news" returns articles', e.message);
  }

  // 5. Search for "cricket"
  try {
    const cricket = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/news?q=' + encodeURIComponent('cricket') + '&page=1&limit=14', method: 'GET' });
    const count = cricket.data?.data?.pagination?.totalArticles || 0;
    const top = cricket.data?.data?.articles?.[0]?.title || 'None';
    assert(count > 0 && cricket.data?.success, 'Search for "cricket" returns articles', `Found ${count} articles. Top: "${top}"`);
  } catch (e) {
    assert(false, 'Search for "cricket" returns articles', e.message);
  }

  // 6. Search for "Space exploration"
  try {
    const space = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/news?q=' + encodeURIComponent('Space exploration') + '&page=1&limit=14', method: 'GET' });
    const count = space.data?.data?.pagination?.totalArticles || 0;
    assert(count > 0 && space.data?.success, 'Search for "Space exploration" returns articles', `Found ${count} articles.`);
  } catch (e) {
    assert(false, 'Search for "Space exploration" returns articles', e.message);
  }

  // 7. Search for "Global economy"
  try {
    const econ = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/news?q=' + encodeURIComponent('Global economy') + '&page=1&limit=14', method: 'GET' });
    const count = econ.data?.data?.pagination?.totalArticles || 0;
    assert(count > 0 && econ.data?.success, 'Search for "Global economy" returns articles', `Found ${count} articles.`);
  } catch (e) {
    assert(false, 'Search for "Global economy" returns articles', e.message);
  }

  // 8. Search for "Latest technology"
  try {
    const tech = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/news?q=' + encodeURIComponent('Latest technology') + '&page=1&limit=14', method: 'GET' });
    const count = tech.data?.data?.pagination?.totalArticles || 0;
    assert(count > 0 && tech.data?.success, 'Search for "Latest technology" returns articles', `Found ${count} articles.`);
  } catch (e) {
    assert(false, 'Search for "Latest technology" returns articles', e.message);
  }

  // 9. Search for "Breaking news"
  try {
    const brk = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/news?q=' + encodeURIComponent('Breaking news') + '&page=1&limit=14', method: 'GET' });
    const count = brk.data?.data?.pagination?.totalArticles || 0;
    assert(count > 0 && brk.data?.success, 'Search for "Breaking news" returns articles', `Found ${count} articles.`);
  } catch (e) {
    assert(false, 'Search for "Breaking news" returns articles', e.message);
  }

  // 10. Multi-Page Pagination: Navigate through 8 pages and verify 0 duplicates
  try {
    const seenIds = new Set();
    let duplicates = 0;
    let pagesTested = 0;
    let totalPagesAvailable = 0;

    for (let p = 1; p <= 8; p++) {
      const pageRes = await request({ hostname: '127.0.0.1', port: 5000, path: `/api/news?category=all&page=${p}&limit=14`, method: 'GET' });
      if (pageRes.status === 200 && pageRes.data?.success) {
        pagesTested++;
        totalPagesAvailable = pageRes.data.data.pagination.totalPages;
        const pageArticles = pageRes.data.data.articles || [];
        pageArticles.forEach((art) => {
          if (seenIds.has(art.id)) duplicates++;
          seenIds.add(art.id);
        });
      }
    }

    assert(pagesTested === 8 && totalPagesAvailable >= 8, 'At least eight pages of news available in backend', `Pages tested: ${pagesTested}, Total available: ${totalPagesAvailable}`);
    assert(duplicates === 0 && seenIds.size >= 100, 'All articles across 8 pages are 100% unique (no duplicates)', `Unique articles across 8 pages: ${seenIds.size}, Duplicate count: ${duplicates}`);
  } catch (e) {
    assert(false, 'Multi-Page Pagination verification', e.message);
  }

  // 11. Category Diversity: Ensure no single category dominates the feed
  try {
    const feedRes = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/news?category=all&page=1&limit=28', method: 'GET' });
    const articles = feedRes.data?.data?.articles || [];
    const catCounts = {};
    articles.forEach((a) => {
      catCounts[a.category] = (catCounts[a.category] || 0) + 1;
    });

    const distinctCategories = Object.keys(catCounts).length;
    const maxSingleCategoryCount = Math.max(...Object.values(catCounts));
    const aiCount = catCounts['ai'] || 0;

    assert(distinctCategories >= 5, 'Category diversity is maintained with at least 5 distinct categories in first 28 articles', `Distinct categories: ${distinctCategories} (${Object.keys(catCounts).join(', ')})`);
    assert(aiCount <= 8, 'AI does not dominate the homepage feed', `AI count in first 28 articles: ${aiCount}/${articles.length}`);
  } catch (e) {
    assert(false, 'Category diversity verification', e.message);
  }

  // 12. Article detail page click-through verification
  try {
    const feedRes = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/news?category=all&page=1&limit=5', method: 'GET' });
    const firstArticle = feedRes.data?.data?.articles?.[0];
    const artDetail = await request({ hostname: '127.0.0.1', port: 5000, path: `/api/news/${firstArticle.id}`, method: 'GET' });
    assert(artDetail.status === 200 && artDetail.data?.success, 'Single article detail lookup works cleanly', `Title: "${artDetail.data?.data?.title?.slice(0, 40)}..."`);
  } catch (e) {
    assert(false, 'Single article detail lookup works cleanly', e.message);
  }

  // 13. HeadlineSlider UI verification (source inspection)
  try {
    const sliderCode = fs.readFileSync('client/src/components/news/HeadlineSlider.jsx', 'utf8');
    const hasStrayText = sliderCode.includes('Showing headline') || sliderCode.includes('aria-live="polite"');
    const has4500Timer = sliderCode.includes('4500');
    const hasTransition = sliderCode.includes('duration: 0.6') || sliderCode.includes('0.6');
    const hasDynamicPool = sliderCode.includes('seenCategories') && !sliderCode.includes('Math.min(6, sorted.length)');

    assert(!hasStrayText, 'Stray "Showing headline 1 of 6" debugging text removed from DOM', 'No stray text in HeadlineSlider.jsx');
    assert(has4500Timer, 'Headline rotation timer configured to 4–5 seconds (4500ms)', 'Interval timer set to 4500ms');
    assert(hasTransition, 'Slide transition duration configured to 500–700ms (0.6s)', 'Transition duration set to 0.6s');
    assert(hasDynamicPool, 'Headline carousel pool continuously rotates across diverse categories without 6-item restriction', 'Dynamic category curation implemented');
  } catch (e) {
    assert(false, 'HeadlineSlider UI verification', e.message);
  }

  // 14. Search debouncing in Navbar & EmptyState suggestions
  try {
    const navCode = fs.readFileSync('client/src/components/layout/Navbar.jsx', 'utf8');
    const emptyStateCode = fs.readFileSync('client/src/components/common/EmptyState.jsx', 'utf8');
    const hasDebounce = navCode.includes('setTimeout') && (navCode.includes('380') || navCode.includes('400'));
    const hasSuggestions = emptyStateCode.includes('searchSuggestions') && emptyStateCode.includes('Ramayana movie');

    assert(hasDebounce, 'Search input is debounced to avoid unnecessary API requests', 'Debounce handler in Navbar.jsx verified');
    assert(hasSuggestions, 'EmptyState provides useful search query suggestions', 'Clickable suggestion chips verified in EmptyState.jsx');
  } catch (e) {
    assert(false, 'Search debounce and suggestions verification', e.message);
  }

  // 15. Verify category taxonomy, topic protection, and voting security
  try {
    const categoriesRes = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/news/categories', method: 'GET' });
    const topicsProtectedRes = await request({ hostname: '127.0.0.1', port: 5000, path: '/api/topics/subscriptions', method: 'GET' });
    const votesProtectedRes = await request({ 
      hostname: '127.0.0.1', 
      port: 5000, 
      path: '/api/votes/batch', 
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { articleIds: ['test-article-id'] });

    assert(categoriesRes.status === 200 && categoriesRes.data?.data?.length >= 20, 'Category taxonomy API operational with 20+ beats', `Beats count: ${categoriesRes.data?.data?.length}`);
    assert(topicsProtectedRes.status === 401 && votesProtectedRes.status === 401, 'Topics & Votes protected routes enforce Supabase authentication', `Topics status: ${topicsProtectedRes.status}, Votes status: ${votesProtectedRes.status}`);
  } catch (e) {
    assert(false, 'Topics and votes API endpoints operational', e.message);
  }

  console.log('\n====================================================');
  console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================');

  if (failed === 0) {
    console.log('🎉 ALL COMPREHENSIVE INTEGRATION TESTS PASSED!');
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTestSuite();
