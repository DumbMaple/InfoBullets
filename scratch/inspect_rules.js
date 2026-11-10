const fs = require('fs');

function inspectFile(filePath) {
  const css = fs.readFileSync(filePath, 'utf8');
  const lines = css.split('\n');

  ['.category-nav-wrapper', '.pagination-bar', '.editorial-footer', '.navbar-header'].forEach(term => {
    console.log(`\n=== [${filePath}] Searching: ${term} ===`);
    lines.forEach((l, i) => {
      if (l.includes(term)) {
        // print surrounding lines
        const start = Math.max(0, i - 1);
        const end = Math.min(lines.length - 1, i + 8);
        console.log(`--- Line ${i + 1} ---`);
        for (let j = start; j <= end; j++) {
          console.log(`${j + 1}: ${lines[j]}`);
        }
      }
    });
  });
}

inspectFile('client/src/App.css');
inspectFile('client/src/index.css');

