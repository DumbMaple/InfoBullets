import Parser from 'rss-parser';

const parser = new Parser({
  customFields: {
    item: [
      ['enclosure', 'enclosure'],
      ['media:content', 'media:content']
    ]
  },
  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
});

const toiFeeds = [
  { city: 'Raipur', url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128833038.cms' },
  { city: 'Bhopal', url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128838597.cms' },
  { city: 'Indore', url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128838598.cms' },
  { city: 'Delhi', url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms' },
  { city: 'Mumbai', url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128838597.cms' }, // let's check
  { city: 'Lucknow', url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128819658.cms' },
  { city: 'Patna', url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128817995.cms' },
  { city: 'Chandigarh', url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128816762.cms' }
];

async function checkToi() {
  for (const t of toiFeeds) {
    try {
      const feed = await parser.parseURL(t.url);
      const items = feed.items || [];
      const imgCount = items.filter(it => it.enclosure?.url).length;
      console.log(`[OK] ${t.city} -> ${items.length} items (${imgCount} images). "${items[0]?.title?.slice(0, 45)}"`);
    } catch (err) {
      console.log(`[ERR] ${t.city} -> ${err.message}`);
    }
  }
}
checkToi();

