/**
 * Abstract Provider Adapter Interface
 * All concrete news providers (RSS, GNews, NewsData) must implement this contract.
 */
export class BaseNewsProvider {
  constructor(name = 'BaseProvider') {
    this.name = name;
  }

  /**
   * Fetches articles by category name
   * @param {string} category - e.g., 'world', 'technology', 'ai', 'business', 'science', 'sports'
   * @returns {Promise<Array>} - Array of normalized InfoBulletArticle objects
   */
  async fetchByCategory(category) {
    throw new Error(`fetchByCategory() must be implemented by ${this.constructor.name}`);
  }

  /**
   * Fetches articles matching a keyword query
   * @param {string} query - Keyword search term
   * @returns {Promise<Array>} - Array of normalized InfoBulletArticle objects
   */
  async search(query) {
    throw new Error(`search() must be implemented by ${this.constructor.name}`);
  }
}
