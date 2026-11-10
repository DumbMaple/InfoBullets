const fs = require('fs');
const path = require('path');

console.log('=== BACKEND ROUTES & CONTROLLERS ===');
const routeFiles = fs.readdirSync('server/src/routes');
routeFiles.forEach(file => {
  const content = fs.readFileSync(path.join('server/src/routes', file), 'utf8');
  console.log(`\n--- ${file} ---`);
  const lines = content.split('\n');
  lines.forEach(l => {
    if (l.includes('router.') || l.includes('.get(') || l.includes('.post(') || l.includes('.put(') || l.includes('.delete(')) {
      console.log(' ', l.trim());
    }
  });
});

console.log('\n=== FRONTEND API CALLS (client/src) ===');
function searchClientApi(dir) {
  fs.readdirSync(dir).forEach(file => {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) searchClientApi(full);
    else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      const content = fs.readFileSync(full, 'utf8');
      const apiCalls = content.match(/api\.(get|post|put|delete|patch)\(['"`][^'"`]+['"`]/g);
      if (apiCalls) {
        console.log(`[${file}]`);
        apiCalls.forEach(c => console.log('  ', c));
      }
    }
  });
}
searchClientApi('client/src');

