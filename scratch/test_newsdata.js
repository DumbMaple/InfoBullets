import dotenv from 'dotenv';
dotenv.config({ path: 'server/.env' });
import { NewsDataNewsProvider } from '../server/src/services/providers/NewsDataNewsProvider.js';

const provider = new NewsDataNewsProvider();
console.log('Provider name:', provider.name);
console.log('Is enabled?:', provider.isEnabled());

if (provider.isEnabled()) {
  console.log('Testing NewsData.io fetch for category "india"...');
  try {
    const articles = await provider.fetchByCategory('india');
    if (articles && articles.length > 0) {
      console.log(`✅ NewsData.io SUCCESS! Retrieved ${articles.length} articles.`);
      console.log('First article title:', articles[0].title);
      console.log('First article source:', articles[0].source?.name);
    } else {
      console.log('⚠️ NewsData.io returned 0 articles or null.');
    }
  } catch (err) {
    console.error('❌ NewsData.io error:', err.message);
  }
} else {
  console.log('NewsData.io provider is not enabled.');
}

