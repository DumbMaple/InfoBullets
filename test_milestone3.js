const API_BASE = 'http://localhost:5000/api';
const CLIENT_BASE = 'http://localhost:5173';

async function runMilestone3Verification() {
  console.log('====================================================');
  console.log('🧪 RUNNING INFOBULLETS MILESTONE 3 VERIFICATION TEST');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function report(name, condition, extra = '') {
    if (condition) {
      console.log(`✅ [PASS] ${name}${extra ? ' - ' + extra : ''}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${name}${extra ? ' - ' + extra : ''}`);
      failed++;
    }
  }

  // 1. Health check
  try {
    const res = await fetch(`${API_BASE}/health`);
    const health = await res.json();
    report('Backend Health & Supabase Connection', health?.status === 'ok' && health?.database?.isConnected, `Status: ${health?.status}, Provider: ${health?.database?.provider}`);
  } catch (err) {
    report('Backend Health', false, err.message);
  }

  // 2. Feed retrieval & image pipeline test
  let testArticle = null;
  try {
    const res = await fetch(`${API_BASE}/news?category=technology&limit=6`);
    const feed = await res.json();
    const articles = feed?.data?.articles || [];
    report('News Feed Retrieval', articles.length > 0, `Retrieved ${articles.length} articles`);
    
    // Check images
    const allHaveImages = articles.every((a) => typeof a.imageUrl === 'string' && a.imageUrl.startsWith('http'));
    report('Article Images Pipeline', allHaveImages, `All ${articles.length} articles contain valid HTTP image URLs`);
    testArticle = articles[0];
  } catch (err) {
    report('News Feed & Image Pipeline', false, err.message);
  }

  // 3. Dedicated article details & multi-section journalistic structure
  if (testArticle) {
    try {
      const res = await fetch(`${API_BASE}/news/${testArticle.id}`);
      const artRes = await res.json();
      const detailed = artRes?.data;
      report('Dedicated Article API (/api/news/:id)', Boolean(detailed), `Loaded article ID: ${testArticle.id}`);
      
      const structured = detailed?.structuredContent || {};
      report('Structured Section: Executive Summary', Boolean(structured.executiveSummary), structured.executiveSummary?.substring(0, 50) + '...');
      report('Structured Section: Key Facts', Array.isArray(structured.keyFacts) && structured.keyFacts.length >= 3, `Count: ${structured.keyFacts?.length}`);
      report('Structured Section: Detailed Analysis', Array.isArray(structured.detailedExplanation) && structured.detailedExplanation.length >= 2, `Paragraphs: ${structured.detailedExplanation?.length}`);
      report('Structured Section: Background & Context', Boolean(structured.backgroundAndContext), 'Verified historical/sector context present');
      report('Structured Section: Key Entities Involved', Array.isArray(structured.keyEntities) && structured.keyEntities.length >= 2, `Entities: ${structured.keyEntities?.map(e => e.name).join(', ')}`);
      report('Structured Section: Timeline of Events', Array.isArray(structured.timeline) && structured.timeline.length >= 2, `Timeline phases: ${structured.timeline?.length}`);
      report('Structured Section: Consequences & Implications', Boolean(structured.implications), 'Verified strategic consequences present');
      report('Structured Section: Takeaways', Array.isArray(structured.takeaways) && structured.takeaways.length >= 2, `Takeaways: ${structured.takeaways?.length}`);
      report('Structured Section: Related Articles', Array.isArray(detailed?.relatedArticles) && detailed.relatedArticles.length > 0, `Related count: ${detailed.relatedArticles?.length}`);
    } catch (err) {
      report('Dedicated Article Endpoint', false, err.message);
    }
  }

  // 4. Test Categories List
  try {
    const res = await fetch(`${API_BASE}/news/categories`);
    const catsRes = await res.json();
    const cats = catsRes?.data || [];
    report('Categories & Beats Taxonomy', cats.length >= 20, `Loaded ${cats.length} beats across Global, Entertainment, Regional`);
  } catch (err) {
    report('Categories List', false, err.message);
  }

  // 5. Test Frontend Server HTML & Routing Bundle
  try {
    const res = await fetch(CLIENT_BASE);
    const html = await res.text();
    report('Frontend Vite Dev Server (localhost:5173)', res.status === 200, 'Serving InfoBullets web portal');
    report('Frontend Root Mount', html.includes('id="root"'), 'Root React mounting container confirmed');
  } catch (err) {
    report('Frontend Server', false, err.message);
  }

  console.log('\n====================================================');
  console.log(`TOTAL PASSED: ${passed}`);
  console.log(`TOTAL FAILED: ${failed}`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runMilestone3Verification();
