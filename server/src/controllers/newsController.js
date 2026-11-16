import { getNews, getArticleById, CATEGORIES } from '../services/newsService.js';
import { parseSearchIntent } from '../services/regionalSearchEngine.js';

export const getFeed = async (req, res, next) => {
  try {
    const { category = 'all', q = '', page = 1, limit = 16, refresh = false } = req.query;

    const data = await getNews({
      category: String(category),
      query: String(q),
      page: Number(page),
      limit: Number(limit),
      refresh: refresh === 'true' || refresh === true
    });

    if (q && data && data.meta) {
      data.meta.intent = parseSearchIntent(String(q));
    }

    res.json({
      success: true,
      data
    });
  } catch (err) {
    next(err);
  }
};

export const getPersonalizedFeed = async (req, res, next) => {
  try {
    const userPrefs = req.user?.preferences || {};
    
    // Extract preferences with fallback support from query params or editorial defaults
    const preferredCategories = Array.isArray(userPrefs.preferredCategories) && userPrefs.preferredCategories.length > 0
      ? userPrefs.preferredCategories
      : (req.query.categories ? req.query.categories.split(',') : (userPrefs.categories || ['india', 'technology', 'business', 'science']));
    
    const followedTopics = Array.isArray(userPrefs.followedTopics) && userPrefs.followedTopics.length > 0
      ? userPrefs.followedTopics
      : (req.query.topics ? req.query.topics.split(',') : []);

    const topicsOfInterest = Array.isArray(userPrefs.topicsOfInterest) && userPrefs.topicsOfInterest.length > 0
      ? userPrefs.topicsOfInterest
      : (req.query.interests ? req.query.interests.split(',') : []);

    const preferredRegions = Array.isArray(userPrefs.preferredRegions) && userPrefs.preferredRegions.length > 0
      ? userPrefs.preferredRegions
      : (req.query.regions ? req.query.regions.split(',') : ['national', 'chhattisgarh', 'raipur']);

    const mutedTopics = Array.isArray(userPrefs.mutedTopics) ? userPrefs.mutedTopics.map(t => t.toLowerCase()) : [];
    const preferredLanguage = userPrefs.preferredLanguage || req.query.language || 'both';

    // Helper to test if an article is muted
    const isMuted = (article) => {
      if (!article || mutedTopics.length === 0) return false;
      const text = `${article.title || ''} ${article.description || ''} ${article.category || ''}`.toLowerCase();
      return mutedTopics.some(m => text.includes(m));
    };

    // 1. Fetch diverse candidate pools concurrently
    const categoriesToFetch = Array.from(new Set([
      'all',
      ...preferredCategories.slice(0, 4),
      'india',
      'technology',
      'chhattisgarh',
      'raipur'
    ]));

    const poolResults = await Promise.allSettled(
      categoriesToFetch.map(cat => getNews({ category: cat, limit: 12 }))
    );

    const allCandidateArticles = [];
    poolResults.forEach(r => {
      if (r.status === 'fulfilled' && r.value?.articles) {
        allCandidateArticles.push(...r.value.articles);
      }
    });

    // Deduplication tracking set to ensure zero duplicates across all sections
    const seenIds = new Set();
    const takeArticles = (articles, count = 4, filterFn = null) => {
      const selected = [];
      for (const art of articles) {
        if (!art || !art.id) continue;
        if (seenIds.has(art.id)) continue;
        if (isMuted(art)) continue;
        if (filterFn && !filterFn(art)) continue;

        seenIds.add(art.id);
        selected.push(art);
        if (selected.length >= count) break;
      }
      return selected;
    };

    // Section 1: Your Daily Briefing (Top 4 critical stories matching core interests)
    const dailyBriefing = takeArticles(allCandidateArticles, 4, (a) => {
      const cat = (a.category || '').toLowerCase();
      return preferredCategories.map(c => c.toLowerCase()).includes(cat) || cat === 'india' || cat === 'world';
    });

    // Section 2: For You (Tailored stream reflecting user's chosen categories)
    const forYou = takeArticles(allCandidateArticles, 6, (a) => {
      const cat = (a.category || '').toLowerCase();
      return preferredCategories.map(c => c.toLowerCase()).includes(cat);
    });

    // Section 3: Your Topics (Stories matching followed topics or user keywords)
    const yourTopics = takeArticles(allCandidateArticles, 4, (a) => {
      if (followedTopics.length === 0 && topicsOfInterest.length === 0) return true;
      const combined = [...followedTopics, ...topicsOfInterest].map(t => t.toLowerCase());
      const text = `${a.title || ''} ${a.description || ''} ${a.category || ''}`.toLowerCase();
      return combined.some(topic => text.includes(topic));
    });

    // Section 4: Regional Pulse (Dispatches from preferred regional feeds)
    const regionalPulse = takeArticles(allCandidateArticles, 4, (a) => {
      const cat = (a.category || '').toLowerCase();
      const loc = (a.locationTag || '').toLowerCase();
      const isRegionalCategory = ['chhattisgarh', 'raipur', 'indian_states', 'live_hindustan'].includes(cat);
      const isRegionalLocation = preferredRegions.some(reg => loc.includes(reg.toLowerCase()));
      return isRegionalCategory || isRegionalLocation;
    });

    // Section 5: Breaking Developments (Wire stories published in recent hours)
    const breakingDevelopments = takeArticles(allCandidateArticles, 4, (a) => {
      return a.isBreaking || (a.publishedAt && Date.now() - new Date(a.publishedAt).getTime() < 36000000);
    });

    // Section 6: Deep Reads (Long-form, comprehensive investigative analysis)
    const deepReads = takeArticles(allCandidateArticles, 4, (a) => {
      return a.structuredContent?.coreReporting?.length > 1 || (a.description && a.description.length > 180);
    });

    // Section 7: Most Important Today (Remaining top editorial dispatches)
    const mostImportantToday = takeArticles(allCandidateArticles, 6);

    res.json({
      success: true,
      data: {
        sections: {
          dailyBriefing,
          forYou,
          yourTopics,
          regionalPulse,
          breakingDevelopments,
          deepReads,
          mostImportantToday
        },
        meta: {
          personalized: Boolean(req.user),
          onboardingCompleted: Boolean(userPrefs.onboardingCompleted),
          preferredLanguage,
          categoriesCount: preferredCategories.length,
          totalArticlesInFeed: seenIds.size
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

export const getArticle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const article = await getArticleById(id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found in recent dispatches cache. Please explore the live feed.'
      });
    }

    res.json({
      success: true,
      data: article
    });
  } catch (err) {
    next(err);
  }
};

export const getCategoriesList = (req, res) => {
  res.json({
    success: true,
    data: CATEGORIES
  });
};
