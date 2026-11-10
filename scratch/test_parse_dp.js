async function parseTest2() {
  const gnewsUrl = 'https://news.google.com/rss/articles/CBMiiwFBVV95cUxQbS0yMGNDMjk3NmROMERXa2Y0aW40WUtoTXRjM0ZKbEZtZzBISzBxYmdheDFNV0doZ0c2bkNJYjZKUmRrYVpva25ZZ1NFOFZCWVVJV1NGYmotNWpFcUZtZnEtS29QZUpQdGNrYW1iX1JET19pUF9ScjZuR2JIck5JM2o0YjBiNmphVk40?oc=5';
  const res = await fetch(gnewsUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  const html = await res.text();
  const cwizMatch = html.match(/<c-wiz[^>]+data-p="([^"]+)"/);
  const raw = cwizMatch[1].replace(/&quot;/g, '"');
  // raw is: %.@.[["en-IN"...], "CBMi...", 1, 1, null, false, ts, "sig"]
  // If we remove %.@. leaving [["en-IN"...], "CBMi...", ...], let's check bracket balance:
  let str = raw.replace('%.@.', '');
  console.log('Open brackets:', (str.match(/\[/g) || []).length);
  console.log('Close brackets:', (str.match(/\]/g) || []).length);
  if (str.startsWith('[[') && !str.endsWith(']]')) {
    // There are 5 opens and 4 closes or vice versa
    // Let's add ']' at the end or remove '[' at the start
    console.log('Open brackets != Close brackets');
  }
  // Try wrapping in '[' ... ']' or removing first '['
  try {
    const v1 = JSON.parse(str + ']');
    console.log('Success with str + "]"! length:', v1.length);
  } catch(e) {
    console.log('v1 failed:', e.message);
  }
  try {
    const v2 = JSON.parse('[' + str);
    console.log('Success with "[" + str! length:', v2.length);
  } catch(e) {
    console.log('v2 failed:', e.message);
  }
}
parseTest2();
