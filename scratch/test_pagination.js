import http from 'http';

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { resolve({ raw: data }); }
      });
    }).on('error', reject);
  });
}

async function testPagination() {
  console.log('Testing paginated feeds across at least 8 pages...');
  const seenIds = new Set();
  let duplicateCount = 0;
  let totalRetrieved = 0;
  let totalAvailablePages = 0;

  for (let page = 1; page <= 8; page++) {
    const res = await get(`http://127.0.0.1:5000/api/news?category=all&page=${page}&limit=14`);
    if (!res.success) {
      console.error(`Page ${page} failed:`, res);
      break;
    }

    const { articles, pagination } = res.data;
    totalAvailablePages = pagination.totalPages;
    console.log(`Page ${page}/${pagination.totalPages}: ${articles.length} articles (Total articles available in feed: ${pagination.totalArticles})`);

    articles.forEach((art) => {
      totalRetrieved++;
      if (seenIds.has(art.id)) {
        duplicateCount++;
        console.warn(`Duplicate found across pages! ID: ${art.id}, title: ${art.title}`);
      } else {
        seenIds.add(art.id);
      }
    });
  }

  console.log('\n=== PAGINATION VERIFICATION RESULTS ===');
  console.log(`Total Pages Available in Backend: ${totalAvailablePages}`);
  console.log(`Total Articles Retrieved across 8 pages: ${totalRetrieved}`);
  console.log(`Unique Articles: ${seenIds.size}`);
  console.log(`Duplicate Count: ${duplicateCount}`);
  console.log(`PASS: ${duplicateCount === 0 && totalAvailablePages >= 8 && seenIds.size >= 100 ? 'YES' : 'NO'}`);
}

testPagination();

