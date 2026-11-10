import { getNews } from '../server/src/services/newsService.js';

async function test() {
  const feed = await getNews({ category: 'all', page: 1, limit: 5 });
  feed.articles.forEach((a, i) => {
    console.log(`\n--- Article ${i + 1} (${a.source?.name}) ---`);
    console.log('Title:', a.title);
    console.log('Desc:', a.description);
    console.log('Snippet:', a.contentSnippet);
  });
}

test();

