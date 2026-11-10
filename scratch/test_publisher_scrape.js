import * as cheerio from 'cheerio';

async function testFetchPublisher() {
  const url = 'https://www.cricbuzz.com/cricket-news/140842/bcci-moves-ranji-matches-out-of-raipur';
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    }
  });
  const html = await res.text();
  const $ = cheerio.load(html);

  const ogImage = $('meta[property="og:image"]').attr('content') || $('meta[name="twitter:image"]').attr('content');
  const title = $('meta[property="og:title"]').attr('content') || $('title').text();
  const author = $('meta[name="author"]').attr('content') || $('[rel="author"]').text() || $('.author').text();
  
  // Extract article paragraphs
  const paragraphs = [];
  $('article p, [itemprop="articleBody"] p, .cb-nws-dtl-p, p').each((i, el) => {
    const text = $(el).text().trim();
    if (text.length > 40 && !text.includes('cookie') && !text.includes('privacy') && !text.includes('copyright')) {
      paragraphs.push(text);
    }
  });

  console.log('Real Title:', title);
  console.log('Real OG Image:', ogImage);
  console.log('Real Author:', author.trim());
  console.log('Paragraph count:', paragraphs.length);
  console.log('Sample Paragraph 1:', paragraphs[0]);
  console.log('Sample Paragraph 2:', paragraphs[1]);
}

testFetchPublisher();

