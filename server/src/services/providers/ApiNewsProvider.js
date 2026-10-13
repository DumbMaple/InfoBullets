import { BaseNewsProvider } from './BaseNewsProvider.js';
import { normalizeArticle } from '../../utils/articleNormalizer.js';

export class ApiNewsProvider extends BaseNewsProvider {
  constructor() {
    super('ApiNewsProvider');
    this.apiKey = process.env.NEWS_API_KEY || null;
    this.baseUrl = 'https://gnews.io/api/v4';
  }

  async fetchByCategory(category = 'general') {
    if (!this.apiKey) {
      console.warn('[ApiNewsProvider] No NEWS_API_KEY configured in server/.env.');
      return [];
    }

    try {
      const topic = category === 'all' ? 'general' : category;
      const url = `${this.baseUrl}/top-headlines?category=${topic}&lang=en&apikey=${this.apiKey}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`API News Provider error: HTTP ${response.status}`);
      }

      const data = await response.json();
      if (!data.articles || !Array.isArray(data.articles)) return [];

      return data.articles.map((item) => normalizeArticle(item, category));
    } catch (err) {
      console.error('[ApiNewsProvider] Request failed:', err.message);
      return [];
    }
  }

  async search(query = '') {
    if (!this.apiKey || !query) return [];

    try {
      const url = `${this.baseUrl}/search?q=${encodeURIComponent(query)}&lang=en&apikey=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) throw new Error(`API Search error: HTTP ${response.status}`);

      const data = await response.json();
      if (!data.articles || !Array.isArray(data.articles)) return [];

      return data.articles.map((item) => normalizeArticle(item, 'search'));
    } catch (err) {
      console.error('[ApiNewsProvider] Search request failed:', err.message);
      return [];
    }
  }
}
