import { getCache, setCache } from '../utils/cache.js';
import { RssNewsProvider } from './providers/RssNewsProvider.js';
import { ApiNewsProvider } from './providers/ApiNewsProvider.js';

// The 6 main beats + All Stories Taxonomy
export const CATEGORIES = [
  { id: 'all', label: 'All Stories', icon: 'Sparkles', description: 'Curated mix of top breaking stories across all beats' },
  { id: 'world', label: 'World News', icon: 'Globe', description: 'Geopolitics, diplomacy, international developments' },
  { id: 'technology', label: 'Technology', icon: 'Code', description: 'Software engineering, cybersecurity, gadgets, and silicon' },
  { id: 'ai', label: 'Artificial Intelligence', icon: 'Cpu', description: 'LLMs, autonomous agents, neural nets, and AI breakthroughs' },
  { id: 'business', label: 'Business & Markets', icon: 'TrendingUp', description: 'Global finance, startups, venture capital, and economy' },
  { id: 'science', label: 'Science & Space', icon: 'Atom', description: 'Cosmology, biotech, climate science, and discoveries' },
  { id: 'sports', label: 'Sports', icon: 'Trophy', description: 'Championships, athletics, global tournaments, and leagues' }
];

// Factory: Instantiate swappable provider based on configuration
const providerType = (process.env.NEWS_PROVIDER || 'rss').toLowerCase();
const activeProvider = providerType === 'api' ? new ApiNewsProvider() : new RssNewsProvider();

console.log(`📡 News Ingestion Engine initialized with: ${activeProvider.name}`);

/**
 * Public service method to fetch paginated news with caching and resilient fallbacks
 */
export const getNews = async ({ category = 'all', query = '', page = 1, limit = 16, refresh = false }) => {
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
  const catKey = category.toLowerCase().trim();
  const searchKey = query.trim().toLowerCase();

  const cacheKey = searchKey ? `search:${searchKey}` : `category:${catKey === 'all' ? 'general' : catKey}`;

  let articles = null;
  let isCacheHit = false;

  // 1. Check in-memory cache
  if (!refresh) {
    articles = getCache(cacheKey);
    if (articles) {
      isCacheHit = true;
    }
  }

  // 2. Fetch from active provider on cache miss
  if (!articles) {
    try {
      if (searchKey) {
        articles = await activeProvider.search(searchKey);
      } else {
        const fetchBeat = catKey === 'all' ? 'general' : catKey;
        articles = await activeProvider.fetchByCategory(fetchBeat);
      }

      // Populate cache if items received
      if (Array.isArray(articles) && articles.length > 0) {
        const ttl = parseInt(process.env.CACHE_TTL_SECONDS || '900', 10);
        setCache(cacheKey, articles, ttl);
      }
    } catch (err) {
      console.error(`[newsService] Provider error for ${cacheKey}:`, err.message);
      // Fallback: If cache has any stale data, serve it gracefully
      articles = getCache(cacheKey) || [];
    }
  }

  articles = articles || [];

  // 3. Paginate results
  const totalArticles = articles.length;
  const totalPages = Math.ceil(totalArticles / limitNum) || 1;
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginated = articles.slice(startIndex, endIndex);

  return {
    articles: paginated,
    pagination: {
      currentPage: pageNum,
      totalPages,
      totalArticles,
      limit: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1
    },
    meta: {
      category: catKey,
      query: searchKey || null,
      provider: activeProvider.name,
      cached: isCacheHit,
      timestamp: new Date().toISOString()
    }
  };
};

/**
 * Retrieve single article by deterministic ID
 */
export const getArticleById = async (id) => {
  for (const cat of ['general', 'world', 'technology', 'ai', 'business', 'science', 'sports']) {
    const cached = getCache(`category:${cat}`);
    if (Array.isArray(cached)) {
      const match = cached.find((item) => item.id === id);
      if (match) return match;
    }
  }
  return null;
};
