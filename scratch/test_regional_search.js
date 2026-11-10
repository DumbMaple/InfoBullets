import { executeRegionalSearch } from '../server/src/services/regionalSearchEngine.js';

const queries = [
  'Raipur',
  'Raipur today',
  'Raipur education',
  'Chhattisgarh politics',
  'What happened in Raipur?'
];

async function runTests() {
  for (const q of queries) {
    try {
      console.log(`\n========================================`);
      console.log(`TESTING QUERY: "${q}"`);
      console.log(`========================================`);
      const res = await executeRegionalSearch(q);
      console.log('Clean Query:', res.cleanQuery);
      console.log('Detected Intent:', JSON.stringify(res.intent));
      console.log('Total Results:', res.count);
      if (res.articles && res.articles.length > 0) {
        res.articles.slice(0, 3).forEach((a, i) => {
          console.log(`  [${i + 1}] ${a.title.slice(0, 60)}...`);
          console.log(`      Location: ${a.locationTag} | Authentic: ${a.isAuthenticImage}`);
          console.log(`      Image: ${a.imageUrl?.slice(0, 75)}...`);
        });
      }
    } catch (err) {
      console.error(`Error testing query "${q}":`, err.message);
    }
  }
}

runTests();

