const fs = require('fs');
const env = fs.readFileSync('server/.env', 'utf8');

function checkKey(name) {
  const line = env.split('\n').find(l => l.trim().startsWith(name + '='));
  if (!line) return { name, exists: false, isPlaceholder: true };
  const val = line.substring(line.indexOf('=') + 1).trim();
  const isPlaceholder = val.includes('your_') || val.includes('placeholder') || val.length === 0;
  return { name, exists: true, isPlaceholder, length: val.length, prefix: val.substring(0, 4) };
}

console.log(checkKey('GEMINI_API_KEY'));
console.log(checkKey('GEMINI_MODEL'));
console.log(checkKey('NEWSDATA_API_KEY'));

