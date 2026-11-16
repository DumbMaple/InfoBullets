import Parser from 'rss-parser';
import { BaseNewsProvider } from './BaseNewsProvider.js';
import { normalizeArticle } from '../../utils/articleNormalizer.js';
import { executeRegionalSearch, parseSearchIntent } from '../regionalSearchEngine.js';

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
      timeout: 4500,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 InfoBullets/2.0'
      }
    });

    // Curated direct publisher feeds that retain authentic high-resolution images
    this.categoryFeeds = {
      // General Beats - Top stories with real photography from NDTV, BBC, and Cricket
      general: [
        'https://feeds.feedburner.com/ndtvnews-top-stories',
        'https://feeds.bbci.co.uk/news/rss.xml',
        'https://feeds.feedburner.com/ndtvsports-cricket'
      ],
      india: [
        'https://feeds.feedburner.com/ndtvnews-india-news',
        'https://feeds.feedburner.com/ndtvnews-top-stories'
      ],
      world: [
        'https://feeds.bbci.co.uk/news/world/rss.xml',
        'https://feeds.bbci.co.uk/news/rss.xml'
      ],
      politics: [
        'https://feeds.feedburner.com/ndtvnews-india-news',
        'https://feeds.bbci.co.uk/news/world/rss.xml'
      ],
      business: [
        'https://feeds.bbci.co.uk/news/business/rss.xml',
        'https://feeds.feedburner.com/ndtvprofit-latest'
      ],
      technology: [
        'https://feeds.feedburner.com/gadgets360-latest',
        'https://feeds.bbci.co.uk/news/technology/rss.xml',
        'https://www.wired.com/feed/rss'
      ],
      ai: [
        'https://www.wired.com/feed/tag/ai/latest/rss',
        'https://feeds.bbci.co.uk/news/technology/rss.xml',
        'https://feeds.feedburner.com/gadgets360-latest'
      ],
      science: [
        'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml',
        'https://www.wired.com/feed/category/science/latest/rss'
      ],
      space: [
        'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml',
        'https://www.wired.com/feed/category/science/latest/rss'
      ],
      environment: [
        'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml'
      ],
      health: [
        'https://feeds.bbci.co.uk/news/health/rss.xml'
      ],
      education: [
        'https://feeds.feedburner.com/ndtvnews-top-stories'
      ],
      general_knowledge: [
        'https://feeds.bbci.co.uk/news/magazine/rss.xml',
        'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml'
      ],
      sports: [
        'https://feeds.feedburner.com/ndtvsports-cricket',
        'https://feeds.bbci.co.uk/sport/rss.xml'
      ],

      // Entertainment Beats
      entertainment: [
        'https://feeds.feedburner.com/ndtvmovies-latest',
        'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml',
        'https://variety.com/feed/'
      ],
      anime_manga: [
        'https://www.animenewsnetwork.com/all/rss.xml'
      ],
      movies: [
        'https://feeds.feedburner.com/ndtvmovies-latest',
        'https://variety.com/feed/'
      ],
      tv_series: [
        'https://variety.com/feed/',
        'https://feeds.feedburner.com/ndtvmovies-latest'
      ],
      celebrities: [
        'https://feeds.feedburner.com/ndtvmovies-latest',
        'https://variety.com/feed/'
      ],
      music: [
        'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml',
        'https://variety.com/feed/'
      ],
      kpop: [
        'https://variety.com/feed/'
      ],
      gaming: [
        'https://feeds.feedburner.com/ign/all',
        'https://www.wired.com/feed/category/gear/latest/rss'
      ],
      pop_culture: [
        'https://variety.com/feed/',
        'https://feeds.feedburner.com/ndtvmovies-latest'
      ],

      // Regional Beats with authentic local RSS feeds and genuine publisher photography
      chhattisgarh: [
        'https://timesofindia.indiatimes.com/rssfeeds/-2128833038.cms',
        'https://news.google.com/rss/headlines/section/geo/Raipur?hl=hi&gl=IN&ceid=IN:hi',
        'https://news.google.com/rss/search?q=Chhattisgarh+when%3A2d&hl=en-IN&gl=IN&ceid=IN:en'
      ],
      raipur: [
        'https://timesofindia.indiatimes.com/rssfeeds/-2128833038.cms',
        'https://news.google.com/rss/headlines/section/geo/Raipur?hl=hi&gl=IN&ceid=IN:hi',
        'https://news.google.com/rss/search?q=Raipur+when%3A2d&hl=en-IN&gl=IN&ceid=IN:en'
      ],
      indian_states: [
        'https://timesofindia.indiatimes.com/rssfeeds/-2128833038.cms',
        'https://timesofindia.indiatimes.com/rssfeeds/-2128838597.cms',
        'https://timesofindia.indiatimes.com/rssfeeds/-2128819658.cms',
        'https://timesofindia.indiatimes.com/rssfeeds/-2128817995.cms'
      ],
      live_hindustan: [
        'https://news.google.com/rss/headlines/section/geo/Raipur?hl=hi&gl=IN&ceid=IN:hi'
      ]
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

  async fetchAllCategories() {
    const feedDefs = [
      { url: 'https://feeds.feedburner.com/ndtvnews-india-news', cat: 'india' },
      { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', cat: 'world' },
      { url: 'https://feeds.bbci.co.uk/news/business/rss.xml', cat: 'business' },
      { url: 'https://feeds.feedburner.com/ndtvprofit-latest', cat: 'business' },
      { url: 'https://feeds.feedburner.com/gadgets360-latest', cat: 'technology' },
      { url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', cat: 'technology' },
      { url: 'https://www.wired.com/feed/tag/ai/latest/rss', cat: 'ai' },
      { url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', cat: 'science' },
      { url: 'https://www.wired.com/feed/category/science/latest/rss', cat: 'space' },
      { url: 'https://feeds.feedburner.com/ndtvsports-cricket', cat: 'sports' },
      { url: 'https://feeds.bbci.co.uk/sport/rss.xml', cat: 'sports' },
      { url: 'https://feeds.feedburner.com/ndtvmovies-latest', cat: 'entertainment' },
      { url: 'https://variety.com/feed/', cat: 'entertainment' },
      { url: 'https://feeds.feedburner.com/ign/all', cat: 'gaming' },
      { url: 'https://feeds.feedburner.com/ndtvnews-top-stories', cat: 'general' },
      { url: 'https://feeds.bbci.co.uk/news/rss.xml', cat: 'world' }
    ];

    const promises = feedDefs.map((f) => this.fetchSingleUrl(f.url, f.cat));
    const settled = await Promise.allSettled(promises);

    const buckets = {};
    feedDefs.forEach((f, idx) => {
      const res = settled[idx];
      const items = res.status === 'fulfilled' && Array.isArray(res.value) ? res.value : [];
      if (!buckets[f.cat]) buckets[f.cat] = [];
      buckets[f.cat].push(...items);
    });

    // Sort items within each category bucket: authentic image first, then recency
    Object.keys(buckets).forEach((cat) => {
      buckets[cat].sort((a, b) => {
        if (a.isAuthenticImage && !b.isAuthenticImage) return -1;
        if (!a.isAuthenticImage && b.isAuthenticImage) return 1;
        const timeA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
        const timeB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
        return timeB - timeA;
      });
    });

    // Interleave across distinct category streams for rich variety and prevent any category from dominating
    const categoryOrder = [
      'india',
      'world',
      'business',
      'technology',
      'science',
      'space',
      'sports',
      'entertainment',
      'ai',
      'gaming',
      'general'
    ];

    const interleaved = [];
    const seenIds = new Set();
    const seenTitles = new Set();
    const maxItems = Math.max(...Object.values(buckets).map((b) => b.length), 0);

    for (let round = 0; round < maxItems; round++) {
      for (const cat of categoryOrder) {
        const pool = buckets[cat];
        if (pool && pool[round]) {
          const art = pool[round];
          if (!art || !art.id) continue;
          const normTitle = (art.title || '').trim().toLowerCase();
          if (!seenIds.has(art.id) && !seenTitles.has(normTitle)) {
            seenIds.add(art.id);
            seenTitles.add(normTitle);
            interleaved.push(art);
          }
        }
      }
    }

    return interleaved;
  }

  async fetchByCategory(category = 'general') {
    const catKey = (category || 'general').toLowerCase().trim();
    if (catKey === 'all') {
      return this.fetchAllCategories();
    }

    const feedUrls = this.categoryFeeds[catKey] || this.categoryFeeds.general;
    const urlList = Array.isArray(feedUrls) ? feedUrls : [feedUrls];

    const promises = urlList.map((url) => this.fetchSingleUrl(url, catKey));
    const settled = await Promise.allSettled(promises);
    const combined = [];

    settled.forEach((res) => {
      if (res.status === 'fulfilled' && Array.isArray(res.value)) {
        combined.push(...res.value);
      }
    });

    // Deduplicate by ID and clean title
    const seen = new Set();
    const deduped = [];

    for (const art of combined) {
      if (!art || !art.id) continue;
      const normalizedTitle = (art.title || '').trim().toLowerCase();
      if (!seen.has(art.id) && !seen.has(normalizedTitle)) {
        seen.add(art.id);
        seen.add(normalizedTitle);
        deduped.push(art);
      }
    }

    // Sort: prioritize authentic news photos, then date descending
    deduped.sort((a, b) => {
      if (a.isAuthenticImage && !b.isAuthenticImage) return -1;
      if (!a.isAuthenticImage && b.isAuthenticImage) return 1;
      const timeA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const timeB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return timeB - timeA;
    });

    return deduped;
  }

  async search(query) {
    if (!query || typeof query !== 'string') return [];
    const q = query.trim();
    if (!q) return [];

    // Check if query has regional, freshness, or conversational intent
    const intent = parseSearchIntent(q);
    if (intent.detectedLocation || intent.hasFreshnessIntent || intent.rawQuery !== intent.cleanQuery) {
      try {
        const regionalResult = await executeRegionalSearch(q);
        if (regionalResult?.articles?.length > 0) {
          return regionalResult.articles;
        }
      } catch (err) {
        console.warn('[RssNewsProvider] Regional search fallback:', err.message);
      }
    }

    const lowerQ = q.toLowerCase();
    const queryTokens = lowerQ
      .split(/\s+/)
      .map((t) => t.replace(/[^a-z0-9]/gi, ''))
      .filter((t) => t.length > 1);

    // 1. Live Google News RSS search (India & Global editions)
    const encodedQ = encodeURIComponent(q);
    const searchUrls = [
      `https://news.google.com/rss/search?q=${encodedQ}&hl=en-IN&gl=IN&ceid=IN:en`,
      `https://news.google.com/rss/search?q=${encodedQ}&hl=en-US&gl=US&ceid=US:en`
    ];

    const searchPromises = searchUrls.map((url) => this.fetchSingleUrl(url, 'general'));
    const settledSearch = await Promise.allSettled(searchPromises);
    const searchArticles = [];
    settledSearch.forEach((res) => {
      if (res.status === 'fulfilled' && Array.isArray(res.value)) {
        searchArticles.push(...res.value);
      }
    });

    // 2. Also search all category feeds
    let localArticles = [];
    try {
      localArticles = await this.fetchAllCategories();
    } catch {
      localArticles = [];
    }

    // 3. Score candidates with accurate regex matching
    const scoredList = [];
    const seenIds = new Set();
    const seenTitles = new Set();

    // Create word boundary regexes for query tokens
    const tokenRegexes = queryTokens.map((t) => ({
      token: t,
      reg: new RegExp(`\\b${t}(?:s|es|d|ed|ing)?\\b`, 'i')
    }));

    // Process searchArticles first (inherently relevant from Google News search)
    for (const art of searchArticles) {
      if (!art || !art.id) continue;
      const normTitle = (art.title || '').trim().toLowerCase().replace(/[^a-z0-9]/gi, ' ');
      if (seenIds.has(art.id) || seenTitles.has(normTitle)) continue;

      let score = 50; // High baseline relevance from search provider
      const titleLower = (art.title || '').toLowerCase();
      if (titleLower.includes(lowerQ)) score += 30;
      tokenRegexes.forEach(({ reg }) => {
        if (reg.test(titleLower)) score += 10;
      });

      if (art.isAuthenticImage) score += 5;

      seenIds.add(art.id);
      seenTitles.add(normTitle);
      scoredList.push({ article: art, score });
    }

    // Process local category articles with strict relevance threshold
    for (const art of localArticles) {
      if (!art || !art.id) continue;
      const titleLower = (art.title || '').toLowerCase();
      const descLower = (art.description || art.contentSnippet || '').toLowerCase();
      const normTitle = titleLower.replace(/[^a-z0-9]/gi, ' ').trim();

      if (seenIds.has(art.id) || seenTitles.has(normTitle)) continue;

      let score = 0;

      // Exact phrase match
      if (titleLower.includes(lowerQ)) score += 40;
      else if (descLower.includes(lowerQ)) score += 20;

      // Token matches with word boundaries
      let tokensMatched = 0;
      tokenRegexes.forEach(({ reg }) => {
        if (reg.test(titleLower)) {
          score += 15;
          tokensMatched++;
        } else if (reg.test(descLower)) {
          score += 6;
        }
      });

      if (queryTokens.length > 1 && tokensMatched >= queryTokens.length) {
        score += 25;
      }

      // Only include local items that have strong relevance
      if (score >= 20) {
        if (art.isAuthenticImage) score += 5;
        seenIds.add(art.id);
        seenTitles.add(normTitle);
        scoredList.push({ article: art, score });
      }
    }

    // Sort by relevance score descending, then publication time descending
    scoredList.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const timeA = a.article.publishedAt ? new Date(a.article.publishedAt).getTime() : 0;
      const timeB = b.article.publishedAt ? new Date(b.article.publishedAt).getTime() : 0;
      return timeB - timeA;
    });

    return scoredList.map((item) => item.article);
  }
}
