import Parser from 'rss-parser';

const parser = new Parser({
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  }
});

const geoFeeds = [
  { name: 'Google News Geo Raipur (EN)', url: 'https://news.google.com/rss/headlines/section/geo/Raipur?hl=en-IN&gl=IN&ceid=IN:en' },
  { name: 'Google News Geo Chhattisgarh (EN)', url: 'https://news.google.com/rss/headlines/section/geo/Chhattisgarh?hl=en-IN&gl=IN&ceid=IN:en' },
  { name: 'Google News Geo Raipur (HI)', url: 'https://news.google.com/rss/headlines/section/geo/Raipur?hl=hi&gl=IN&ceid=IN:hi' },
  { name: 'Google News Geo Bhopal (EN)', url: 'https://news.google.com/rss/headlines/section/geo/Bhopal?hl=en-IN&gl=IN&ceid=IN:en' },
  { name: 'Google News Search Raipur Today', url: 'https://news.google.com/rss/search?q=Raipur+when%3A2d&hl=en-IN&gl=IN&ceid=IN:en' }
];

async function testGeo() {
  for (const g of geoFeeds) {
    try {
      const feed = await parser.parseURL(g.url);
      console.log(`[OK] ${g.name} -> ${feed.items?.length || 0} items. Sample: "${feed.items?.[0]?.title?.slice(0, 50)}"`);
    } catch (err) {
      console.log(`[ERR] ${g.name} -> ${err.message}`);
    }
  }
}
testGeo();

