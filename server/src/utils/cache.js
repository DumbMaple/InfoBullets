import NodeCache from 'node-cache';

// Configurable TTL via environment variables (default: 900 seconds / 15 minutes)
const defaultTTL = parseInt(process.env.CACHE_TTL_SECONDS || '900', 10);

const cache = new NodeCache({
  stdTTL: defaultTTL,
  checkperiod: 120, // Clean expired keys every 2 minutes
  useClones: false
});

export const getCache = (key) => cache.get(key);

export const setCache = (key, data, ttl = defaultTTL) => cache.set(key, data, ttl);

export const deleteCache = (key) => cache.del(key);

export const flushCache = () => cache.flushAll();

export const getCacheStats = () => cache.getStats();

export default cache;
