import Parser from 'rss-parser';

const parser = new Parser({
  customFields: {
    item: [
      ['media:content', 'media:content'],
      ['media:thumbnail', 'media:thumbnail'],
      ['enclosure', 'enclosure'],
      ['content:encoded', 'content:encoded']
    ]
  },
  timeout: 8000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  }
});

const candidateFeeds = [
  { name: 'Live Hindustan Chhattisgarh', url: 'https://www.livehindustan.com/rss/chhattisgarh' },
  { name: 'Live Hindustan Raipur', url: 'https://www.livehindustan.com/rss/chhattisgarh/raipur' },
  { name: 'Live Hindustan MP', url: 'https://www.livehindustan.com/rss/madhya-pradesh' },
  { name: 'News18 Chhattisgarh', url: 'https://hindi.news18.com/rss/chhattisgarh.xml' },
  { name: 'News18 MP', url: 'https://hindi.news18.com/rss/madhya-pradesh.xml' },
  { name: 'TOI Raipur', url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128833038.cms' },
  { name: 'TOI Bhopal', url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128838597.cms' },
  { name: 'Patrika Chhattisgarh', url: 'https://www.patrika.com/rss/chhattisgarh-news.xml' },
  { name: 'The Hitavada', url: 'https://www.thehitavada.com/feed' }
];

async function testFeeds() {
  for (const f of candidateFeeds) {
    try {
      const feed = await parser.parseURL(f.url);
      const items = feed.items || [];
      const hasImages = items.filter(it => it.enclosure?.url || it['media:content'] || it['content:encoded']?.includes('<img')).length;
      console.log(`[OK] ${f.name} -> ${items.length} items (${hasImages} with images). Sample: "${items[0]?.title?.slice(0, 45)}"`);
    } catch (err) {
      console.log(`[ERR] ${f.name} -> ${err.message}`);
    }
  }
}

testFeeds();

