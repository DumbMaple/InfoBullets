async function inspectHtml() {
  const url = 'https://news.google.com/rss/articles/CBMiiwFBVV95cUxQbS0yMGNDMjk3NmROMERXa2Y0aW40WUtoTXRjM0ZKbEZtZzBISzBxYmdheDFNV0doZ0c2bkNJYjZKUmRrYVpva25ZZ1NFOFZCWVVJV1NGYmotNWpFcUZtZnEtS29QZUpQdGNrYW1iX1JET19pUF9ScjZuR2JIck5JM2o0YjBiNmphVk40?oc=5';
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    }
  });
  const html = await res.text();
  console.log('Status:', res.status);
  console.log('Content-Type:', res.headers.get('content-type'));
  // Find all <c-wiz> or data- elements
  const cwizMatches = html.match(/<c-wiz[^>]+>/g);
  console.log('c-wiz tags:', cwizMatches?.slice(0, 3));
  // Look for any href in the document
  const allHrefs = [...html.matchAll(/href=["']([^"']+)["']/g)].map(m => m[1]);
  console.log('Sample hrefs:', allHrefs.slice(0, 10));
}
inspectHtml();

