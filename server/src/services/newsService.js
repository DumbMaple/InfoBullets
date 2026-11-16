import { getCache, setCache } from '../utils/cache.js';
import { RssNewsProvider } from './providers/RssNewsProvider.js';
import { NewsDataNewsProvider } from './providers/NewsDataNewsProvider.js';
import { dispatchNotificationForTopic } from '../controllers/topicController.js';
import { synthesizeComprehensiveArticle } from '../utils/articleSynthesizer.js';
import { enrichArticleDetails } from './articleEnricher.js';
import { enrichArticlesWithAuthenticImages } from './imageResolver.js';

// Complete Editorial Taxonomy with General, Entertainment, and Regional beats
export const CATEGORIES = [
  // Global & General Beats
  { id: 'all', label: 'All Stories', group: 'general', icon: 'Sparkles', description: 'Curated mix of top breaking stories across all beats' },
  { id: 'india', label: 'India', group: 'general', icon: 'Globe', description: 'National news, domestic policies, and civic dispatches' },
  { id: 'world', label: 'World News', group: 'general', icon: 'Globe', description: 'Geopolitics, diplomacy, international developments' },
  { id: 'politics', label: 'Politics', group: 'general', icon: 'Shield', description: 'Elections, government affairs, legislative analysis' },
  { id: 'business', label: 'Business & Markets', group: 'general', icon: 'TrendingUp', description: 'Global finance, startups, venture capital, and economy' },
  { id: 'technology', label: 'Technology', group: 'general', icon: 'Code', description: 'Software engineering, cybersecurity, gadgets, and silicon' },
  { id: 'ai', label: 'Artificial Intelligence', group: 'general', icon: 'Cpu', description: 'LLMs, autonomous agents, neural nets, and AI breakthroughs' },
  { id: 'science', label: 'Science', group: 'general', icon: 'Atom', description: 'Physics, biology, scientific breakthroughs, and labs' },
  { id: 'space', label: 'Space & Astronomy', group: 'general', icon: 'Compass', description: 'ISRO, NASA, missions, cosmology, and planetary research' },
  { id: 'environment', label: 'Environment', group: 'general', icon: 'Leaf', description: 'Climate initiatives, ecology, renewable power, conservation' },
  { id: 'health', label: 'Health & Medicine', group: 'general', icon: 'HeartPulse', description: 'Wellness, medical research, clinical studies, public health' },
  { id: 'education', label: 'Education', group: 'general', icon: 'GraduationCap', description: 'Universities, academic curricula, admissions, research' },
  { id: 'general_knowledge', label: 'General Knowledge', group: 'general', icon: 'BookOpen', description: 'Discoveries, historical contexts, insights, trivia' },
  { id: 'sports', label: 'Sports', group: 'general', icon: 'Trophy', description: 'Cricket, tournaments, football, athletics, championships' },

  // Entertainment Beats
  { id: 'anime_manga', label: 'Anime & Manga', group: 'entertainment', icon: 'Tv', description: 'Seasonal series, studio dispatches, manga serialization' },
  { id: 'movies', label: 'Movies & Cinema', group: 'entertainment', icon: 'Film', description: 'Box office, film reviews, festival screenings, directors' },
  { id: 'tv_series', label: 'TV & Web Series', group: 'entertainment', icon: 'Tv', description: 'Streaming originals, weekly episodic coverage, OTT' },
  { id: 'celebrities', label: 'Actors & Celebrities', group: 'entertainment', icon: 'Star', description: 'Interviews, profiles, industry figures, red carpets' },
  { id: 'music', label: 'Singers & Music', group: 'entertainment', icon: 'Music', description: 'Album debuts, music charts, studio recordings, concerts' },
  { id: 'kpop', label: 'K-pop & Global Music', group: 'entertainment', icon: 'Headphones', description: 'Global idols, comebacks, worldwide charts, tours' },
  { id: 'gaming', label: 'Gaming & Esports', group: 'entertainment', icon: 'Gamepad2', description: 'Console releases, esports leagues, gaming hardware' },
  { id: 'pop_culture', label: 'Pop Culture', group: 'entertainment', icon: 'Sparkles', description: 'Viral movements, digital arts, entertainment phenomena' },

  // Regional Indian Beats
  { id: 'chhattisgarh', label: 'Chhattisgarh', group: 'regional', icon: 'MapPin', description: 'State governance, community dispatches, culture, local beats' },
  { id: 'raipur', label: 'Raipur', group: 'regional', icon: 'Building2', description: 'Capital city administration, civic reports, urban updates' },
  { id: 'indian_states', label: 'Indian States', group: 'regional', icon: 'Map', description: 'Inter-state news, regional governance, nationwide coverage' },
  { id: 'live_hindustan', label: 'Live Hindustan', group: 'regional', icon: 'Newspaper', description: 'Permitted regional dispatches with full canonical attribution' }
];

// Persistent in-memory article registry for direct URL routing and refresh resilience
const articleRegistry = new Map();

// Initialize Providers
const rssProvider = new RssNewsProvider();
const newsDataProvider = new NewsDataNewsProvider();

console.log(`📡 Primary News Engine: ${rssProvider.name}`);
if (newsDataProvider.isEnabled()) {
  console.log(`📡 Secondary News Engine Enabled: ${newsDataProvider.name}`);
} else {
  console.log(`ℹ️  NewsData.io provider idle (NEWSDATA_API_KEY optional). Operating with resilient direct publisher RSS feeds.`);
}

/**
 * Public service method to fetch paginated news with caching and resilient fallbacks
 */
export const getNews = async ({ category = 'all', query = '', page = 1, limit = 16, refresh = false }) => {
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
  const catKey = category.toLowerCase().trim();
  const searchKey = query.trim().toLowerCase();

  const cacheKey = searchKey ? `search:${searchKey}` : `category:${catKey}`;

  let articles = null;
  let isCacheHit = false;
  let usedProvider = rssProvider.name;

  // 1. Check in-memory cache
  if (!refresh) {
    articles = getCache(cacheKey);
    if (articles) {
      isCacheHit = true;
    }
  }

  // 2. Fetch from active providers on cache miss
  if (!articles) {
    try {
      if (newsDataProvider.isEnabled() && process.env.NEWS_PROVIDER === 'newsdata') {
        articles = searchKey
          ? await newsDataProvider.search(searchKey)
          : await newsDataProvider.fetchByCategory(catKey);
        if (articles && articles.length > 0) {
          usedProvider = newsDataProvider.name;
        }
      }

      if (!articles || articles.length === 0) {
        articles = searchKey
          ? await rssProvider.search(searchKey)
          : await rssProvider.fetchByCategory(catKey);
        usedProvider = rssProvider.name;
      }

      if (Array.isArray(articles) && articles.length > 0) {
        const ttl = parseInt(process.env.CACHE_TTL_SECONDS || '900', 10);
        setCache(cacheKey, articles, ttl);

        // Store into global article registry
        articles.forEach((art) => {
          if (art && art.id) {
            articleRegistry.set(art.id, art);
          }
        });

        // Trigger notifications for followed topics
        articles.slice(0, 3).forEach((art) => {
          if (art.topics && Array.isArray(art.topics)) {
            art.topics.forEach((topic) => {
              dispatchNotificationForTopic(art, topic, topic).catch(() => {});
            });
          }
          if (art.category) {
            dispatchNotificationForTopic(art, art.category, art.category).catch(() => {});
          }
        });
      }
    } catch (err) {
      console.error(`[newsService] Provider error for ${cacheKey}:`, err.message);
      articles = getCache(cacheKey) || [];
    }
  }

  articles = articles || [];

  // Register all articles in registry
  articles.forEach((art) => {
    if (art && art.id) {
      articleRegistry.set(art.id, art);
    }
  });

  // 3. Paginate results
  const totalArticles = articles.length;
  const totalPages = Math.ceil(totalArticles / limitNum) || 1;
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginated = articles.slice(startIndex, endIndex);

  // Batch resolve authentic publisher images for the current page
  const enrichedPage = await enrichArticlesWithAuthenticImages(paginated);

  return {
    articles: enrichedPage,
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
      provider: usedProvider,
      cached: isCacheHit,
      timestamp: new Date().toISOString()
    }
  };
};

/**
 * Retrieve single article by deterministic ID across all categories with 12-section Article Enrichment Pipeline
 */
export const getArticleById = async (id) => {
  if (!id) return null;

  // 1. Direct registry lookup
  let found = articleRegistry.get(id);

  // 2. Cache lookup across categories
  if (!found) {
    for (const cat of CATEGORIES) {
      const cached = getCache(`category:${cat.id}`);
      if (Array.isArray(cached)) {
        found = cached.find((item) => item.id === id);
        if (found) {
          articleRegistry.set(id, found);
          break;
        }
      }
    }
  }

  // 3. If still not found, fetch all categories to locate the article
  if (!found) {
    try {
      const pool = await rssProvider.fetchAllCategories();
      pool.forEach((item) => articleRegistry.set(item.id, item));
      found = pool.find((item) => item.id === id);
    } catch (e) {
      console.warn('[newsService] Fallback feed retrieval for ID lookup:', e.message);
    }
  }

  if (!found) {
    return null;
  }

  // 4. Gather related articles pool
  const relatedPool = Array.from(articleRegistry.values());
  const related = relatedPool
    .filter((a) => a.id !== found.id && (a.category === found.category || a.category === 'general'))
    .slice(0, 4);

  // 5. Enrich with 12-section Article Enrichment Pipeline
  try {
    const enriched = await enrichArticleDetails(found);
    if (enriched && enriched.sections) {
      const s = enriched.sections;
      return {
        ...found,
        ...enriched,
        imageUrl: s.heroImage || found.imageUrl,
        isAuthenticImage: enriched.isAuthenticHero || found.isAuthenticImage,
        canonicalUrl: enriched.canonicalUrl || found.url,
        author: enriched.author || found.author,
        sections: s,
        structuredContent: {
          executiveSummary: s.executiveBriefing,
          coreReporting: Array.isArray(s.coreReporting) && s.coreReporting.length > 0
            ? s.coreReporting
            : (s.whatHappened ? s.whatHappened.split('\n\n') : (enriched.rawParagraphs?.slice(0, 5) || [found.description])),
          backgroundAndContext: s.background,
          sectorAnalysis: Array.isArray(s.sectorAnalysis) && s.sectorAnalysis.length > 0
            ? s.sectorAnalysis
            : (s.background ? [s.background] : []),
          deepAnalysis: Array.isArray(s.deepAnalysis) ? s.deepAnalysis : [],
          historicalContext: Array.isArray(s.historicalContext) ? s.historicalContext : [],
          sectorImpact: Array.isArray(s.sectorImpact) ? s.sectorImpact : [],
          timeline: Array.isArray(s.timeline)
            ? s.timeline.map((t) => ({ phase: t.phase || t.time, detail: t.detail || t.event }))
            : [],
          keyFacts: Array.isArray(s.verifiedFacts) && s.verifiedFacts.length > 0
            ? s.verifiedFacts
            : (Array.isArray(s.keyFacts) ? s.keyFacts : []),
          keyEntities: Array.isArray(s.keyEntities) && s.keyEntities.length > 0
            ? s.keyEntities
            : (Array.isArray(s.peopleAndOrganisations) ? s.peopleAndOrganisations : []),
          perspectives: Array.isArray(s.perspectives) ? s.perspectives : [],
          latestDevelopments: s.latestDevelopments,
          whatHappensNext: Array.isArray(s.whatHappensNext) ? s.whatHappensNext : [],
          takeaways: Array.isArray(s.takeaways) && s.takeaways.length > 0
            ? s.takeaways
            : (s.verifiedFacts?.length > 0 ? s.verifiedFacts.slice(0, 6) : [s.executiveBriefing]),
          attribution: s.attribution
        },
        relatedArticles: related
      };
    }
  } catch (err) {
    console.warn('[newsService] Article enrichment fallback:', err.message);
  }

  const synthesized = synthesizeComprehensiveArticle(found, relatedPool);
  return {
    ...synthesized,
    relatedArticles: related
  };
};
