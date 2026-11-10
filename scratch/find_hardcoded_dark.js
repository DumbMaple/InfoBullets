const fs = require('fs');
const css = fs.readFileSync('client/src/App.css', 'utf8');
const lines = css.split('\n');

const darkHexes = /#000|#070707|#0a0a0a|#0d0d0d|#111111|#121212|#141414|#161616|#181818|#1a1a1a|#1f1f1f|#222/i;

console.log('--- Dark Hex Rules Outside of theme blocks ---');
let currentSelector = '';
lines.forEach((line, idx) => {
  const lineNum = idx + 1;
  // If line defines a selector
  if (line.includes('{')) {
    currentSelector = line.trim();
  }
  // Check if dark hex is used and not inside [data-theme="obsidian"] or [data-theme="midnight"]
  if (darkHexes.test(line)) {
    // Check if line is within obsidian or midnight block (roughly lines 5367 to 6879)
    if (lineNum < 5100) {
      console.log(`L${lineNum}: [${currentSelector}] -> ${line.trim()}`);
    }
  }
});

