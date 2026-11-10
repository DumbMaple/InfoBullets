const fs = require('fs');

console.log('=== articleEnricher.js (First 50 lines) ===');
console.log(fs.readFileSync('server/src/services/articleEnricher.js', 'utf8').substring(0, 1500));

console.log('\n=== articleSynthesizer.js (First 50 lines) ===');
console.log(fs.readFileSync('server/src/utils/articleSynthesizer.js', 'utf8').substring(0, 1500));

