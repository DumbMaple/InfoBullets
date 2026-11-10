async function testEndpoints() {
  const BASE_URL = 'http://localhost:5000/api';

  console.log('========================================================');
  console.log('1. TESTING SEARCH: "Raipur"');
  console.log('========================================================');
  try {
    const res = await fetch(`${BASE_URL}/news?q=Raipur&limit=5`);
    const json = await res.json();
    console.log('Success:', json.success);
    console.log('Intent:', JSON.stringify(json.data?.meta?.intent));
    console.log('Articles count:', json.data?.articles?.length);
    if (json.data?.articles?.length > 0) {
      json.data.articles.slice(0, 3).forEach((a, i) => {
        console.log(`  [${i + 1}] ${a.title.slice(0, 60)}...`);
        console.log(`      Location: ${a.locationTag} | Authentic: ${a.isAuthenticImage}`);
        console.log(`      Image: ${a.imageUrl?.slice(0, 70)}...`);
      });
    }
  } catch (e) {
    console.error('Test 1 failed:', e.message);
  }

  console.log('\n========================================================');
  console.log('2. TESTING SEARCH: "Raipur today"');
  console.log('========================================================');
  try {
    const res = await fetch(`${BASE_URL}/news?q=Raipur%20today&limit=5`);
    const json = await res.json();
    console.log('Success:', json.success);
    console.log('Intent:', JSON.stringify(json.data?.meta?.intent));
    console.log('Articles count:', json.data?.articles?.length);
    if (json.data?.articles?.length > 0) {
      json.data.articles.slice(0, 2).forEach((a, i) => {
        console.log(`  [${i + 1}] ${a.title.slice(0, 60)}...`);
        console.log(`      Location: ${a.locationTag} | Freshness boost: ${a.publishedAt}`);
      });
    }
  } catch (e) {
    console.error('Test 2 failed:', e.message);
  }

  console.log('\n========================================================');
  console.log('3. TESTING REGIONAL CATEGORY: "raipur"');
  console.log('========================================================');
  try {
    const res = await fetch(`${BASE_URL}/news?category=raipur&limit=5`);
    const json = await res.json();
    console.log('Success:', json.success);
    console.log('Total articles:', json.data?.pagination?.totalArticles);
    if (json.data?.articles?.length > 0) {
      json.data.articles.slice(0, 3).forEach((a, i) => {
        console.log(`  [${i + 1}] ${a.title.slice(0, 60)}... (Auth: ${a.isAuthenticImage})`);
      });
    }
  } catch (e) {
    console.error('Test 3 failed:', e.message);
  }

  console.log('\n========================================================');
  console.log('4. TESTING IMAGE UNIQUENESS ACROSS 20 ARTICLES');
  console.log('========================================================');
  try {
    const res = await fetch(`${BASE_URL}/news?category=all&limit=20`);
    const json = await res.json();
    const articles = json.data?.articles || [];
    const images = articles.map(a => a.imageUrl).filter(Boolean);
    const uniqueImages = new Set(images);
    console.log(`Total retrieved: ${articles.length}, Total images: ${images.length}, Unique images: ${uniqueImages.size}`);
    console.log(`Duplicates: ${images.length - uniqueImages.size}`);
  } catch (e) {
    console.error('Test 4 failed:', e.message);
  }

  console.log('\n========================================================');
  console.log('5. TESTING 12-SECTION ARTICLE ENRICHMENT');
  console.log('========================================================');
  try {
    // Get one article ID from feed
    const feedRes = await fetch(`${BASE_URL}/news?category=all&limit=3`);
    const feedJson = await feedRes.json();
    const sample = feedJson.data?.articles?.[0];
    if (sample && sample.id) {
      console.log(`Fetching article detail for ID: ${sample.id} (${sample.title.slice(0, 45)}...)`);
      const artRes = await fetch(`${BASE_URL}/news/${sample.id}`);
      const artJson = await artRes.json();
      const art = artJson.data;
      console.log('Success:', artJson.success);
      console.log('Headline:', art.sections?.headline || art.title);
      console.log('Hero Image:', (art.sections?.heroImage || art.imageUrl)?.slice(0, 70));
      console.log('Executive Briefing (preview):', (art.sections?.executiveBriefing || art.structuredContent?.executiveSummary)?.slice(0, 80));
      console.log('Timeline Items:', art.sections?.timeline?.length || art.structuredContent?.timeline?.length);
      console.log('Key Verified Facts:', art.sections?.verifiedFacts?.length || art.structuredContent?.keyFacts?.length);
      console.log('Perspectives:', art.sections?.perspectives?.length || art.structuredContent?.perspectives?.length);
      console.log('What Happens Next:', art.sections?.whatHappensNext?.length || art.structuredContent?.whatHappensNext?.length);
      console.log('Publisher Attribution:', art.sections?.attribution?.publisher || art.source?.name);
      console.log('Related articles count:', art.relatedArticles?.length);
    }
  } catch (e) {
    console.error('Test 5 failed:', e.message);
  }
}

testEndpoints();

