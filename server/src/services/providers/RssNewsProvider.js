import Parser from 'rss-parser';
import { BaseNewsProvider } from './BaseNewsProvider.js';
import { normalizeArticle } from '../../utils/articleNormalizer.js';

export class RssNewsProvider extends BaseNewsProvider {
  constructor() {
    super('RssNewsProvider');
    this.parser = new Parser({
      customFields: {
        item: [
          ['media:content', 'media:content'],
          ['media:thumbnail', 'media:thumbnail'],
          ['content:encoded', 'content:encoded'],
          ['enclosure', 'enclosure'],
          ['dc:creator', 'creator']
        ]
      },
      timeout: 9000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) InfoBullets/1.0 NewsAggregator'
      }
    });

    // Verified topic feeds
    this.categoryFeeds = {
      general: 'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en',
      world: 'https://news.google.com/rss/headlines/section/topic/WORLD?hl=en-US&gl=US&ceid=US:en',
      technology: 'https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en-US&gl=US&ceid=US:en',
      ai: 'https://news.google.com/rss/search?q=Artificial+Intelligence+OR+Generative+AI+OR+LLMs+when:7d&hl=en-US&gl=US&ceid=US:en',
      business: 'https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-US&gl=US&ceid=US:en',
      science: 'https://news.google.com/rss/headlines/section/topic/SCIENCE?hl=en-US&gl=US&ceid=US:en',
      sports: 'https://news.google.com/rss/headlines/section/topic/SPORTS?hl=en-US&gl=US&ceid=US:en'
    };

    // Additional direct tech beat publishers for richness
    this.supplementaryFeeds = {
      ai: ['https://techcrunch.com/category/artificial-intelligence/feed/'],
      technology: ['https://techcrunch.com/feed/', 'https://feeds.arstechnica.com/arstechnica/index']
    };
  }

  async fetchSingleUrl(feedUrl, category) {
    try {
      const feed = await this.parser.parseURL(feedUrl);
      if (!feed || !Array.isArray(feed.items)) return [];
      return feed.items.map((item) => normalizeArticle(item, category));
    } catch (err) {
      console.warn(`[RssNewsProvider] Notice fetching ${feedUrl}:`, err.message);
      return [];
    }
  }

  async fetchByCategory(category = 'general') {
    const catKey = category.toLowerCase().trim();
    const primaryUrl = this.categoryFeeds[catKey] || this.categoryFeeds.general;

    const promises = [this.fetchSingleUrl(primaryUrl, catKey)];

    if (this.supplementaryFeeds[catKey]) {
      this.supplementaryFeeds[catKey].forEach((url) => {
        promises.push(this.fetchSingleUrl(url, catKey));
      });
    }

    const settled = await Promise.allSettled(promises);
    const combined = [];

    settled.forEach((res) => {
      if (res.status === 'fulfilled' && Array.isArray(res.value)) {
        combined.push(...res.value);
      }
    });

    // Deduplicate by ID and clean title
    const seen = new Set();
    const unique = combined.filter((item) => {
      const key = item.id || item.title.toLowerCase().substring(0, 30);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // Sort descending by date (handling null dates safely)
    unique.sort((a, b) => {
      if (!a.publishedAt) return 1;
      if (!b.publishedAt) return -1;
      return new Date(b.publishedAt) - new Date(a.publishedAt);
    });

    return unique;
  }

  async search(query = '') {
    if (!query || query.trim() === '') return [];

    const encoded = encodeURIComponent(query.trim());
    const searchUrl = `https://news.google.com/rss/search?q=${encoded}+when:14d&hl=en-US&gl=US&ceid=US:en`;

    const articles = await this.fetchSingleUrl(searchUrl, 'search');
    return articles;
  }
}
