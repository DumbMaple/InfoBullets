const fs = require('fs');
const path = require('path');

function extractUrls(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, 'utf8');
  const matches = content.match(/https?:\/\/[^\s'"<>`\),]+/g) || [];
  return [...new Set(matches)];
}

console.log('=== RSS FEEDS in RssNewsProvider ===');
extractUrls('server/src/services/providers/RssNewsProvider.js').forEach(u => console.log('  *', u));

console.log('\n=== RSS / URLS in regionalSearchEngine ===');
extractUrls('server/src/services/regionalSearchEngine.js').forEach(u => console.log('  *', u));

console.log('\n=== NewsDataNewsProvider URLS ===');
extractUrls('server/src/services/providers/NewsDataNewsProvider.js').forEach(u => console.log('  *', u));

console.log('\n=== imageResolver URLS / domains ===');
extractUrls('server/src/services/imageResolver.js').forEach(u => console.log('  *', u));

console.log('\n=== articleEnricher URLS / domains ===');
extractUrls('server/src/services/articleEnricher.js').forEach(u => console.log('  *', u));

console.log('\n=== articleSynthesizer ===');
extractUrls('server/src/utils/articleSynthesizer.js').forEach(u => console.log('  *', u));

