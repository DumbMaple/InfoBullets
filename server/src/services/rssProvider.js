import Parser from 'rss-parser';
import { normalizeArticle } from '../utils/articleNormalizer.js';

const parser = new Parser({
  customFields: {
    item: [
      ['media:content', 'media:content'],
      ['media:thumbnail', 'media:thumbnail'],
      ['content:encoded', 'content:encoded'],
      ['enclosure', 'enclosure'],
      ['dc:creator', 'creator']
    ]
  },
  timeout: 8000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) InfoBullets/1.0 NewsAggregator'
  }
});

// Category to RSS Feed mappings
const CATEGORY_FEEDS = {
  general: 'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en',
  world: 'https://news.google.com/rss/headlines/section/topic/WORLD?hl=en-US&gl=US&ceid=US:en',
  technology: 'https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en-US&gl=US&ceid=US:en',
  ai: 'https://news.google.com/rss/search?q=Artificial+Intelligence+OR+Generative+AI+OR+LLMs+when:7d&hl=en-US&gl=US&ceid=US:en',
  business: 'https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-US&gl=US&ceid=US:en',
  science: 'https://news.google.com/rss/headlines/section/topic/SCIENCE?hl=en-US&gl=US&ceid=US:en',
  sports: 'https://news.google.com/rss/headlines/section/topic/SPORTS?hl=en-US&gl=US&ceid=US:en'
};

// Supplementary premium tech feeds for AI & Tech categories
const SPECIALTY_FEEDS = {
  ai: [
    'https://techcrunch.com/category/artificial-intelligence/feed/'
  ],
  technology: [
    'https://techcrunch.com/feed/',
    'https://feeds.arstechnica.com/arstechnica/index'
  ]
};

/**
 * Fetches and parses a single RSS feed
 */
const fetchSingleFeed = async (feedUrl, category) => {
  try {
    const feed = await parser.parseURL(feedUrl);
    if (!feed || !Array.isArray(feed.items)) return [];
    
    return feed.items.map(item => normalizeArticle(item, category));
  } catch (error) {
    console.warn(`⚠️ RSS Feed fetch warning for ${feedUrl}:`, error.message);
    return [];
  }
};

/**
 * Fetch articles for a specific category
 */
export const fetchCategoryFeed = async (category = 'general') => {
  const catKey = category.toLowerCase();
  const primaryUrl = CATEGORY_FEEDS[catKey] || CATEGORY_FEEDS.general;

  const feedsToFetch = [fetchSingleFeed(primaryUrl, catKey)];

  // If AI or Technology, augment with specialized publications
  if (SPECIALTY_FEEDS[catKey]) {
    SPECIALTY_FEEDS[catKey].forEach(url => {
      feedsToFetch.push(fetchSingleFeed(url, catKey));
    });
  }

  const results = await Promise.allSettled(feedsToFetch);
  let allArticles = [];

  results.forEach(res => {
    if (res.status === 'fulfilled' && Array.isArray(res.value)) {
      allArticles.push(...res.value);
    }
  });

  // Deduplicate articles by title and ID
  const seenIds = new Set();
  const uniqueArticles = allArticles.filter(art => {
    const key = art.id || art.title.toLowerCase().substring(0, 30);
    if (seenIds.has(key)) return false;
    seenIds.add(key);
    return true;
  });

  // Sort descending by publication date
  uniqueArticles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

  return uniqueArticles;
};

/**
 * Fetch articles by search query
 */
export const searchFeed = async (query = '') => {
  if (!query || query.trim() === '') return [];

  const encodedQuery = encodeURIComponent(query.trim());
  const searchUrl = `https://news.google.com/rss/search?q=${encodedQuery}+when:14d&hl=en-US&gl=US&ceid=US:en`;

  const articles = await fetchSingleFeed(searchUrl, 'search');
  return articles;
};
