async function testBatchexecuteFinal() {
  const gnewsUrl = 'https://news.google.com/rss/articles/CBMiiwFBVV95cUxQbS0yMGNDMjk3NmROMERXa2Y0aW40WUtoTXRjM0ZKbEZtZzBISzBxYmdheDFNV0doZ0c2bkNJYjZKUmRrYVpva25ZZ1NFOFZCWVVJV1NGYmotNWpFcUZtZnEtS29QZUpQdGNrYW1iX1JET19pUF9ScjZuR2JIck5JM2o0YjBiNmphVk40?oc=5';
  
  const res = await fetch(gnewsUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  const html = await res.text();
  const cwizMatch = html.match(/<c-wiz[^>]+data-p="([^"]+)"/);
  const raw = cwizMatch[1].replace(/&quot;/g, '"');
  const str = raw.replace('%.@.', '');
  const parsed = JSON.parse('[' + str);
  console.log('Parsed successfully:', parsed.map((x, i) => `${i}: ${Array.isArray(x) ? 'array' : typeof x}`));
  console.log('Token:', parsed[1]);
  console.log('Timestamp:', parsed[6]);
  console.log('Signature:', parsed[7]);

  // Request payload format for Fbv4je
  const reqData = [
    "garturlreq",
    parsed[0],
    parsed[1],
    parsed[2],
    parsed[3],
    parsed[4],
    parsed[6],
    parsed[7]
  ];

  const payload = `f.req=${encodeURIComponent(JSON.stringify([[["Fbv4je", JSON.stringify(reqData), null, "generic"]]]))}`;

  const rpcRes = await fetch('https://news.google.com/_/DotsSplashUi/data/batchexecute', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    },
    body: payload
  });

  const text = await rpcRes.text();
  console.log('\nRPC text:', text);

  // Extract resolved URL from RPC response
  const urlMatches = text.match(/https?:\/\/[a-zA-Z0-9.\-_]+\.[a-zA-Z]{2,}\/[^\s"'\],]+/g);
  if (urlMatches) {
    const pub = urlMatches.filter(u => !u.includes('google.com') && !u.includes('gstatic.com'));
    console.log('\n🎯 DECODED ORIGINAL PUBLISHER URL:', pub[0]);
  }
}
testBatchexecuteFinal();
