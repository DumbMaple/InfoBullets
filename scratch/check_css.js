const fs = require('fs');
const css = fs.readFileSync('client/src/App.css', 'utf8');
const lines = css.split('\n');

function findOccurrences(regex, label) {
  console.log(`=== ${label} ===`);
  lines.forEach((l, idx) => {
    if (regex.test(l)) {
      console.log(`Line ${idx+1}: ${l.trim().substring(0, 100)}`);
    }
  });
}

findOccurrences(/\.pagination-bar/, '.pagination-bar');
findOccurrences(/\.category-nav/, '.category-nav');
findOccurrences(/\.editorial-footer/, '.editorial-footer');
findOccurrences(/data-theme.*ivory/, 'ivory theme');
findOccurrences(/\.theme-ivory/, '.theme-ivory');

