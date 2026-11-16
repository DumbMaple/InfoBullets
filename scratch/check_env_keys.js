const fs = require('fs');
const env = fs.readFileSync('server/.env', 'utf8');
const lines = env.split('\n');
lines.forEach(l => {
  l = l.trim();
  if (!l || l.startsWith('#')) return;
  const eq = l.indexOf('=');
  if (eq > 0) {
    const k = l.substring(0, eq).trim();
    const v = l.substring(eq + 1).trim();
    console.log(k, ':', v.length > 0 ? `CONFIGURED (${v.length} chars)` : 'EMPTY');
  }
});

