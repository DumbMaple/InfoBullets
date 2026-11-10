const fs = require('fs');

const auth = fs.readFileSync('server/src/controllers/authController.js', 'utf8');
const lines = auth.split('\n');
lines.forEach((l, i) => {
  if (/oauth|google/i.test(l)) {
    console.log(`L${i+1}: ${l}`);
  }
});

