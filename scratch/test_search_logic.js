import { RssNewsProvider } from '../server/src/services/providers/RssNewsProvider.js';

const provider = new RssNewsProvider();

async function runTest() {
  const testQueries = [
    'Ramayana movie',
    'India news',
    'Artificial Intelligence',
    'Cricket',
    'Space exploration',
    'Global economy',
    'Latest technology',
    'Breaking news'
  ];

  for (const q of testQueries) {
    const results = await provider.search(q);
    console.log(`\n=== QUERY: "${q}" ===`);
    console.log(`Count: ${results.length}`);
    if (results.length > 0) {
      console.log(`Top 1: [${results[0].source?.name}] ${results[0].title}`);
      console.log(`Top 2: [${results[1]?.source?.name}] ${results[1]?.title}`);
    }
  }
}

runTest();

