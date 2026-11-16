import { BaseNewsProvider } from './BaseNewsProvider.js';
import { normalizeArticle } from '../../utils/articleNormalizer.js';
import { getCache, setCache } from '../../utils/cache.js';

export class NewsDataNewsProvider extends BaseNewsProvider {
  constructor() {
    super('NewsDataNewsProvider');
    this.apiKey = process.env.NEWSDATA_API_KEY || null;
    this.baseUrl = 'https://newsdata.io/api/1/latest';
    this.timeout = 7000;
    this.requestCountToday = 0;
    this.dailyLimit = 200; // Free tier plan restriction (200 requests/day)
    this.lastResetDay = new Date().getUTCDate();

    // Map internal categories to NewsData.io supported categories
    this.categoryMap = {
      general: 'top',
      india: 'top',
      world: 'world',
      politics: 'politics',
      business: 'business',
      technology: 'technology',
      ai: 'technology',
      science: 'science',
      space: 'science',
      environment: 'environment',
      health: 'health',
      education: 'education',
      sports: 'sports',
      entertainment: 'entertainment',
      movies: 'entertainment',
      gaming: 'technology'
    };
  }

  isEnabled() {
    return Boolean(this.apiKey && this.apiKey.trim() !== '' && this.apiKey !== 'your_newsdata_api_key_here');
  }

  checkRateLimit() {
    const today = new Date().getUTCDate();
    if (today !== this.lastResetDay) {
      this.requestCountToday = 0;
      this.lastResetDay = today;
    }
    if (this.requestCountToday >= this.dailyLimit) {
      console.warn('[NewsDataNewsProvider] Daily free-plan request limit reached (200 reqs/day). Falling back.');
      return false;
    }
    return true;
  }

  /**
   * Lightweight connectivity test for diagnostic and health monitoring
   * Never exposes the API key in the returned diagnostic object
   */
  async testConnection() {
    if (!this.isEnabled()) {
      return {
        configured: false,
        working: false,
        provider: this.name,
        status: 'unconfigured',
        message: 'NEWSDATA_API_KEY is missing or contains placeholder in server/.env.',
        quota: {
          dailyLimit: this.dailyLimit,
          requestsToday: this.requestCountToday
        }
      };
    }

    if (!this.checkRateLimit()) {
      return {
        configured: true,
        working: false,
        provider: this.name,
        status: 'rate_limited',
        message: `Daily request limit reached (${this.requestCountToday}/${this.dailyLimit} requests/day).`,
        quota: {
          dailyLimit: this.dailyLimit,
          requestsToday: this.requestCountToday
        }
      };
    }

    const start = performance.now();
    try {
      const url = new URL(this.baseUrl);
      url.searchParams.set('apikey', this.apiKey);
      url.searchParams.set('category', 'top');
      url.searchParams.set('language', 'en');
      url.searchParams.set('size', '1');

      const res = await fetch(url.toString(), {
        signal: AbortSignal.timeout(this.timeout)
      });
      const elapsed = Math.round(performance.now() - start);

      if (res.ok) {
        this.requestCountToday++;
        const data = await res.json();
        return {
          configured: true,
          working: true,
          provider: this.name,
          latencyMs: elapsed,
          status: 'active',
          articlesSampled: data.results?.length || 0,
          message: `Successfully connected to NewsData.io API (${elapsed}ms).`,
          quota: {
            dailyLimit: this.dailyLimit,
            requestsToday: this.requestCountToday
          }
        };
      } else {
        return {
          configured: true,
          working: false,
          provider: this.name,
          latencyMs: elapsed,
          status: res.status === 429 ? 'rate_limited' : 'http_error',
          statusCode: res.status,
          message: `NewsData.io returned HTTP ${res.status}: ${res.statusText}`,
          quota: {
            dailyLimit: this.dailyLimit,
            requestsToday: this.requestCountToday
          }
        };
      }
    } catch (err) {
      const elapsed = Math.round(performance.now() - start);
      return {
        configured: true,
        working: false,
        provider: this.name,
        latencyMs: elapsed,
        status: 'error',
        message: `NewsData.io request failed: ${err.message}`,
        quota: {
          dailyLimit: this.dailyLimit,
          requestsToday: this.requestCountToday
        }
      };
    }
  }

  async fetchByCategory(category = 'general') {
    if (!this.isEnabled()) {
      return null;
    }

    if (!this.checkRateLimit()) {
      return null;
    }

    const catKey = category.toLowerCase().trim();
    const mappedCat = this.categoryMap[catKey] || 'top';
    const cacheKey = `newsdata:cat:${mappedCat}`;

    const cached = getCache(cacheKey);
    if (cached) return cached;

    try {
      this.requestCountToday++;
      const url = new URL(this.baseUrl);
      url.searchParams.set('apikey', this.apiKey);
      url.searchParams.set('category', mappedCat);
      url.searchParams.set('language', 'en');
      if (catKey === 'india') {
        url.searchParams.set('country', 'in');
      }

      const res = await fetch(url.toString(), {
        signal: AbortSignal.timeout(this.timeout)
      });

      if (!res.ok) {
        if (res.status === 429) {
          console.warn('[NewsDataNewsProvider] Rate limited (HTTP 429). Will use RSS provider.');
        } else {
          console.warn(`[NewsDataNewsProvider] HTTP error: ${res.status}`);
        }
        return null;
      }

      const data = await res.json();
      if (data && Array.isArray(data.results)) {
        const articles = data.results.map((raw) => {
          return normalizeArticle(
            {
              title: raw.title,
              description: raw.description,
              link: raw.link,
              imageUrl: raw.image_url,
              source: { name: raw.source_name || raw.source_id },
              creator: Array.isArray(raw.creator) ? raw.creator.join(', ') : raw.creator,
              pubDate: raw.pubDate,
              category: catKey
            },
            catKey
          );
        });

        // Cache for 20 minutes to respect free plan rate limits
        setCache(cacheKey, articles, 1200);
        return articles;
      }
      return null;
    } catch (err) {
      console.warn('[NewsDataNewsProvider] Request error:', err.message);
      return null;
    }
  }

  async search(query = '') {
    if (!this.isEnabled() || !this.checkRateLimit()) {
      return null;
    }

    const cacheKey = `newsdata:search:${query.toLowerCase().trim()}`;
    const cached = getCache(cacheKey);
    if (cached) return cached;

    try {
      this.requestCountToday++;
      const url = new URL(this.baseUrl);
      url.searchParams.set('apikey', this.apiKey);
      url.searchParams.set('q', query.trim());
      url.searchParams.set('language', 'en');

      const res = await fetch(url.toString(), {
        signal: AbortSignal.timeout(this.timeout)
      });

      if (!res.ok) return null;

      const data = await res.json();
      if (data && Array.isArray(data.results)) {
        const articles = data.results.map((raw) =>
          normalizeArticle(
            {
              title: raw.title,
              description: raw.description,
              link: raw.link,
              imageUrl: raw.image_url,
              source: { name: raw.source_name || raw.source_id },
              creator: Array.isArray(raw.creator) ? raw.creator.join(', ') : raw.creator,
              pubDate: raw.pubDate,
              category: 'search'
            },
            'search'
          )
        );

        setCache(cacheKey, articles, 900);
        return articles;
      }
      return null;
    } catch (err) {
      console.warn('[NewsDataNewsProvider] Search error:', err.message);
      return null;
    }
  }
}
