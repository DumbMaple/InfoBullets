import * as cheerio from 'cheerio';

async function testLinks() {
  const gnewsUrl = 'https://news.google.com/rss/articles/CBMiiwFBVV95cUxQbS0yMGNDMjk3NmROMERXa2Y0aW40WUtoTXRjM0ZKbEZtZzBISzBxYmdheDFNV0doZ0c2bkNJYjZKUmRrYVpva25ZZ1NFOFZCWVVJV1NGYmotNWpFcUZtZnEtS29QZUpQdGNrYW1iX1JET19pUF9ScjZuR2JIck5JM2o0YjBiNmphVk40?oc=5';
  const res = await fetch(gnewsUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  const html = await res.text();
  const $ = cheerio.load(html);
  $('a').each((i, el) => {
    console.log(`Link ${i}: href="${$(el).attr('href')}" text="${$(el).text().trim().slice(0, 40)}" rel="${$(el).attr('rel')}" target="${$(el).attr('target')}"`);
  });
  // Check meta refresh
  $('meta').each((i, el) => {
    const httpEquiv = $(el).attr('http-equiv');
    const content = $(el).attr('content');
    if (httpEquiv || content?.includes('url=')) {
      console.log('Meta:', httpEquiv, content);
    }
  });
}
testLinks();

