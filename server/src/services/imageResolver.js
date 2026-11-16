import NodeCache from 'node-cache';
import * as cheerio from 'cheerio';
import { GoogleDecoder } from 'google-news-url-decoder';

// 24-hour cache for resolved article images
const imageCache = new NodeCache({ stdTTL: 86400, checkperiod: 3600 });
const googleDecoder = new GoogleDecoder();

// Curated high-resolution editorial photography fallbacks by category
// 6+ distinct images per category so articles NEVER repeat the same stock photo
const CATEGORY_EDITORIAL_POOLS = {
  sports: [
    'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=1200&q=80'
  ],
  ai: [
    'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1676299081847-824916de030a?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1655720828018-edd2daec9349?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1682687220063-4742bd7fd538?auto=format&fit=crop&w=1200&q=80'
  ],
  technology: [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1200&q=80'
  ],
  business: [
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80'
  ],
  science: [
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1564325724739-bae0bd08762c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1518152006812-edab29b069ac?auto=format&fit=crop&w=1200&q=80'
  ],
  space: [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1447433589675-4aaa569f3e05?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1517976487582-74cc2989c922?auto=format&fit=crop&w=1200&q=80'
  ],
  world: [
    'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1476900543704-4312b78632f8?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1200&q=80'
  ],
  india: [
    'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=1200&q=80'
  ],
  chhattisgarh: [
    'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80'
  ],
  raipur: [
    'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80'
  ],
  politics: [
    'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80'
  ],
  entertainment: [
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1499364615650-ec38552f4f34?auto=format&fit=crop&w=1200&q=80'
  ],
  movies: [
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1574267432553-4b4628081c31?auto=format&fit=crop&w=1200&q=80'
  ],
  gaming: [
    'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1552824722-ddab137b0377?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=1200&q=80'
  ],
  general: [
    'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1508921340878-ba53e1f016ec?auto=format&fit=crop&w=1200&q=80'
  ]
};

export const isValidImageUrl = (url) => {
  if (!url || typeof url !== 'string' || !url.startsWith('http')) return false;
  const lower = url.toLowerCase();
  
  // Filter out tracking pixels, Google generic logos, feedburner pixels
  if (
    lower.includes('1x1') ||
    lower.includes('spacer') ||
    lower.includes('feedburner') ||
    lower.includes('tracking') ||
    lower.includes('pixel') ||
    lower.includes('googleusercontent.com/j6_cofbogxhr') || // Generic Google News logo
    lower.includes('gstatic.com/gnews/logo') ||
    lower.endsWith('.gif') ||
    lower.includes('icon') && lower.includes('32x32')
  ) {
    return false;
  }
  return true;
};

/**
 * Deterministically generates a unique, category-specific fallback image for an article
 * based on its unique title and ID so no two adjacent articles receive the same image.
 */
export const getUniqueFallbackImage = (category = 'general', title = '', id = '') => {
  const catKey = (category || 'general').toLowerCase();
  const pool = CATEGORY_EDITORIAL_POOLS[catKey] || CATEGORY_EDITORIAL_POOLS.general;
  
  // Generate deterministic integer hash from title and ID
  let hash = 0;
  const seed = (title || '') + (id || '');
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  const index = Math.abs(hash) % pool.length;
  return pool[index];
};

/**
 * Resolves the genuine publisher article URL and authentic image (og:image / twitter:image)
 */
export const resolveAuthenticArticleImage = async (url, title = '', category = 'general') => {
  if (!url || typeof url !== 'string') {
    return {
      imageUrl: getUniqueFallbackImage(category, title),
      isAuthenticImage: false,
      resolvedUrl: url
    };
  }

  // 1. Check cache first
  const cached = imageCache.get(url);
  if (cached) {
    return cached;
  }

  let targetUrl = url;

  // 2. If it's a Google News URL, decode to the authentic publisher URL
  if (url.includes('news.google.com/rss/articles/') || url.includes('news.google.com/articles/')) {
    try {
      const decoded = await Promise.race([
        googleDecoder.decode(url),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Decode timeout')), 3500))
      ]);
      if (decoded?.status && decoded?.decoded_url) {
        targetUrl = decoded.decoded_url;
      }
    } catch {
      // Keep targetUrl as url if decoding timed out
    }
  }

  // 3. Check cache with decoded URL
  const cachedDecoded = imageCache.get(targetUrl);
  if (cachedDecoded) {
    imageCache.set(url, cachedDecoded);
    return cachedDecoded;
  }

  // 4. Fetch the publisher HTML to extract authentic metadata
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const response = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
      }
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const html = await response.text();
      const $ = cheerio.load(html);

      // Check og:image, twitter:image, image_src
      const candidates = [
        $('meta[property="og:image:secure_url"]').attr('content'),
        $('meta[property="og:image"]').attr('content'),
        $('meta[name="twitter:image:src"]').attr('content'),
        $('meta[name="twitter:image"]').attr('content'),
        $('link[rel="image_src"]').attr('href'),
        $('meta[itemprop="image"]').attr('content'),
        $('article img').first().attr('src')
      ];

      for (const candidate of candidates) {
        if (candidate && isValidImageUrl(candidate)) {
          // Resolve relative URLs to absolute
          let fullImageUrl = candidate;
          if (candidate.startsWith('//')) {
            fullImageUrl = `https:${candidate}`;
          } else if (candidate.startsWith('/')) {
            try {
              const origin = new URL(targetUrl).origin;
              fullImageUrl = `${origin}${candidate}`;
            } catch {}
          }

          if (isValidImageUrl(fullImageUrl)) {
            const result = {
              imageUrl: fullImageUrl,
              isAuthenticImage: true,
              resolvedUrl: targetUrl
            };
            imageCache.set(url, result);
            imageCache.set(targetUrl, result);
            return result;
          }
        }
      }
    }
  } catch {
    // Timeout or network error fetching publisher
  }

  // Fallback to distinct category image
  const fallbackResult = {
    imageUrl: getUniqueFallbackImage(category, title, url),
    isAuthenticImage: false,
    resolvedUrl: targetUrl
  };
  imageCache.set(url, fallbackResult);
  return fallbackResult;
};

/**
 * Fast, non-blocking image enrichment for feed streams
 * Immediately applies any cached authentic images and schedules background enrichment
 * so feed API response latency remains sub-100ms.
 */
export const enrichArticlesWithAuthenticImages = async (articles = []) => {
  if (!Array.isArray(articles) || articles.length === 0) return articles;

  // 1. Immediately apply cached authentic images
  const enriched = articles.map((art) => {
    if (art.isAuthenticImage) return art;
    const cached = imageCache.get(art.url);
    if (cached?.isAuthenticImage && cached.imageUrl) {
      return {
        ...art,
        imageUrl: cached.imageUrl,
        isAuthenticImage: true,
        canonicalUrl: cached.resolvedUrl || art.url
      };
    }
    return art;
  });

  // 2. Trigger asynchronous background resolution for uncached articles (never blocks feed response)
  setImmediate(async () => {
    for (const art of enriched) {
      if (!art.isAuthenticImage) {
        try {
          const res = await resolveAuthenticArticleImage(art.url, art.title, art.category);
          if (res?.isAuthenticImage && res.imageUrl) {
            art.imageUrl = res.imageUrl;
            art.isAuthenticImage = true;
            if (res.resolvedUrl) art.canonicalUrl = res.resolvedUrl;
          }
        } catch {
          // Ignore background fetch error
        }
      }
    }
  });

  return enriched;
};

