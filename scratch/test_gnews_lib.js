import { GoogleDecoder } from 'google-news-url-decoder';

async function testDecoder() {
  const decoder = new GoogleDecoder();
  const url = 'https://news.google.com/rss/articles/CBMiiwFBVV95cUxQbS0yMGNDMjk3NmROMERXa2Y0aW40WUtoTXRjM0ZKbEZtZzBISzBxYmdheDFNV0doZ0c2bkNJYjZKUmRrYVpva25ZZ1NFOFZCWVVJV1NGYmotNWpFcUZtZnEtS29QZUpQdGNrYW1iX1JET19pUF9ScjZuR2JIck5JM2o0YjBiNmphVk40?oc=5';
  
  try {
    const res = await decoder.decode(url);
    console.log('Decoder Result:', res);
  } catch (err) {
    console.error('Decoder Error:', err);
  }
}

testDecoder();

