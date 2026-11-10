import * as cheerio from 'cheerio';

async function test() {
  const link = 'https://news.google.com/rss/articles/CBMiiwFBVV95cUxQbS0yMGNDMjk3NmROMERXa2Y0aW40WUtoTXRjM0ZKbEZtZzBISzBxYmdheDFNV0doZ0c2bkNJYjZKUmRrYVpva25ZZ1NFOFZCWVVJV1NGYmotNWpFcUZtZnEtS29QZUpQdGNrYW1iX1JET19pUF9ScjZuR2JIck5JM2o0YjBiNmphVk40?oc=5';
  const res = await fetch(link, { 
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36' },
    redirect: 'follow'
  });
  const html = await res.text();
  const $ = cheerio.load(html);
  
  console.log('Title:', $('title').text());
  
  // Look for target link in c-wiz or data attributes
  const dataAttributes = [];
  $('*').each((i, el) => {
    const dataUrl = $(el).attr('data-n-au') || $(el).attr('data-url') || $(el).attr('data-href');
    if (dataUrl) dataAttributes.push(dataUrl);
    const href = $(el).attr('href');
    if (href && !href.startsWith('/') && !href.startsWith('./') && !href.includes('google.com')) {
      dataAttributes.push(href);
    }
  });
  console.log('Found direct links / data attrs:', dataAttributes);
  
  // Search for the publisher URL in script tags or JS redirect
  const text = html;
  const match = text.match(/https?:\/\/(?:www\.)?([a-zA-Z0-9-]+\.[a-zA-Z]{2,})[^"'\s<>\\)]+/g);
  if (match) {
    const publisherUrls = match.filter(u => 
      !u.includes('google.') && 
      !u.includes('gstatic.') && 
      !u.includes('w3.org') &&
      !u.includes('schema.org') &&
      !u.includes('googleapis.') &&
      !u.includes('youtube.')
    );
    console.log('Publisher URL candidates in HTML:', [...new Set(publisherUrls)].slice(0, 10));
  }
}
test();
