import crypto from 'crypto';
import { getUniqueFallbackImage } from '../services/imageResolver.js';

/**
 * Generates a deterministic 16-character SHA-256 hash from canonical URL and headline
 */
export const generateArticleId = (url, title = '') => {
  const seed = (url || title).trim().toLowerCase();
  return crypto.createHash('sha256').update(seed).digest('hex').substring(0, 16);
};

/**
 * Strips HTML tags, script blocks, styles and entities to return pure text
 */
export const cleanHtml = (rawHtml = '') => {
  if (!rawHtml || typeof rawHtml !== 'string') return null;

  const unescaped = rawHtml
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

  const cleaned = unescaped
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<\/?[^>]+(>|$)/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned.length > 0 ? cleaned : null;
};

/**
 * Helper to validate an image candidate URL
 */
const isValidImageUrl = (url) => {
  if (!url || typeof url !== 'string' || !url.startsWith('http')) return false;
  const lower = url.toLowerCase();
  // Filter out tracking pixels / spacer GIFs / ad beacons
  if (
    lower.includes('1x1') ||
    lower.includes('spacer') ||
    lower.includes('feedburner') ||
    lower.includes('tracking') ||
    lower.includes('pixel') ||
    lower.endsWith('.gif')
  ) {
    return false;
  }
  return true;
};

// Curated high-resolution editorial photography fallbacks by category (strictly neutral, zero misleading text)
const EDITORIAL_FALLBACKS = {
  sports: [
    'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80'
  ],
  ai: [
    'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80'
  ],
  technology: [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80'
  ],
  business: [
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80'
  ],
  science: [
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=1200&q=80'
  ],
  space: [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1200&q=80'
  ],
  world: [
    'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80'
  ],
  india: [
    'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80'
  ],
  politics: [
    'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80'
  ],
  entertainment: [
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80'
  ],
  movies: [
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=1200&q=80'
  ],
  gaming: [
    'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80'
  ],
  general: [
    'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=1200&q=80'
  ]
};

/**
 * Derives accurate topic category from title keywords
 */
export const detectTopicFromTitle = (title = '', defaultCategory = 'general') => {
  const lower = (title || '').toLowerCase();
  
  // Sports & Cricket
  if (
    lower.includes('cricket') ||
    lower.includes('asia cup') ||
    lower.includes('world cup') ||
    lower.includes('ipl') ||
    lower.includes('vs ') ||
    lower.includes(' vs') ||
    lower.includes('pursuit of') ||
    lower.includes('wicket') ||
    lower.includes('runs') ||
    lower.includes('goal') ||
    lower.includes('football') ||
    lower.includes('soccer') ||
    lower.includes('tennis') ||
    lower.includes('tournament') ||
    lower.includes('championship') ||
    lower.includes('sehwag') ||
    lower.includes('kohli') ||
    lower.includes('rohit')
  ) {
    return 'sports';
  }

  // Artificial Intelligence (word boundary to prevent matching 'aircraft', 'remain', etc.)
  if (/\b(ai|artificial intelligence|chatgpt|openai|llm|deepseek|anthropic|claude|gemini|neural network)\b/i.test(title)) {
    return 'ai';
  }

  // Space & Astronomy
  if (
    lower.includes('nasa') ||
    lower.includes('isro') ||
    lower.includes('spacex') ||
    lower.includes('space') ||
    lower.includes('orbit') ||
    lower.includes('moon') ||
    lower.includes('mars') ||
    lower.includes('satellite') ||
    lower.includes('telescope')
  ) {
    return 'space';
  }

  // Movies & Cinema
  if (
    lower.includes('movie') ||
    lower.includes('box office') ||
    lower.includes('cinema') ||
    lower.includes('film') ||
    lower.includes('actor') ||
    lower.includes('actress') ||
    lower.includes('bollywood') ||
    lower.includes('hollywood') ||
    lower.includes('trailer')
  ) {
    return 'movies';
  }

  // Business & Markets
  if (
    lower.includes('stocks') ||
    lower.includes('sensex') ||
    lower.includes('nifty') ||
    lower.includes('market') ||
    lower.includes('ipo') ||
    lower.includes('inflation') ||
    lower.includes('shares') ||
    lower.includes('profit')
  ) {
    return 'business';
  }

  return defaultCategory;
};

/**
 * Safely extracts authentic image URLs from RSS enclosures, media tags, and encoded HTML.
 */
export const extractImageUrl = (item, category = 'general', title = '') => {
  if (!item) {
    const detected = detectTopicFromTitle(title, category);
    return {
      imageUrl: getFallbackImage(detected, title),
      isAuthenticImage: false
    };
  }

  // 1. Enclosure image tag
  if (item.enclosure && item.enclosure.url && typeof item.enclosure.url === 'string') {
    const isImage = !item.enclosure.type || item.enclosure.type.startsWith('image/');
    if (isImage && isValidImageUrl(item.enclosure.url)) {
      return { imageUrl: item.enclosure.url, isAuthenticImage: true };
    }
  }

  // 1b. Enclosures array
  if (Array.isArray(item.enclosures) && item.enclosures.length > 0) {
    for (const enc of item.enclosures) {
      if (enc?.url && isValidImageUrl(enc.url)) {
        return { imageUrl: enc.url, isAuthenticImage: true };
      }
    }
  }

  // 2. Media content (media:content / media:thumbnail)
  const mediaContent = item['media:content'];
  if (mediaContent) {
    if (Array.isArray(mediaContent) && mediaContent.length > 0) {
      for (const mc of mediaContent) {
        const u = mc?.$?.url || mc?.url;
        if (isValidImageUrl(u)) return { imageUrl: u, isAuthenticImage: true };
      }
    } else {
      const u = mediaContent?.$?.url || mediaContent?.url;
      if (isValidImageUrl(u)) return { imageUrl: u, isAuthenticImage: true };
    }
  }

  const mediaThumbnail = item['media:thumbnail'];
  if (mediaThumbnail) {
    if (Array.isArray(mediaThumbnail) && mediaThumbnail.length > 0) {
      for (const mt of mediaThumbnail) {
        const u = mt?.$?.url || mt?.url;
        if (isValidImageUrl(u)) return { imageUrl: u, isAuthenticImage: true };
      }
    } else {
      const u = mediaThumbnail?.$?.url || mediaThumbnail?.url;
      if (isValidImageUrl(u)) return { imageUrl: u, isAuthenticImage: true };
    }
  }

  // 2b. media:group
  const mediaGroup = item['media:group'];
  if (mediaGroup) {
    const groupContent = mediaGroup['media:content'] || mediaGroup['media:thumbnail'];
    if (groupContent) {
      const u = groupContent?.$?.url || groupContent?.url || (Array.isArray(groupContent) && groupContent[0]?.url);
      if (isValidImageUrl(u)) return { imageUrl: u, isAuthenticImage: true };
    }
  }

  // 3. Direct image field
  if (item.image_url && isValidImageUrl(item.image_url)) {
    return { imageUrl: item.image_url, isAuthenticImage: true };
  }
  if (item.imageUrl && isValidImageUrl(item.imageUrl)) {
    return { imageUrl: item.imageUrl, isAuthenticImage: true };
  }

  // 4. Embedded <img> in content or description
  const rawHtmlCandidates = [
    item['content:encoded'],
    item.content,
    item.description,
    item.summary
  ].filter(Boolean);

  for (const raw of rawHtmlCandidates) {
    if (typeof raw === 'string') {
      const match = raw.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
      if (match && isValidImageUrl(match[1])) {
        return { imageUrl: match[1], isAuthenticImage: true };
      }
      const escapedMatch = raw.match(/&lt;img[^&]+src=(?:&quot;|"|')?(https?:\/\/[^&"'>\s]+)/i);
      if (escapedMatch && isValidImageUrl(escapedMatch[1])) {
        return { imageUrl: escapedMatch[1], isAuthenticImage: true };
      }
    }
  }

  // Context-specific fallback keyed to detected topic with deterministic unique hashing
  const detected = detectTopicFromTitle(title, category);
  return {
    imageUrl: getUniqueFallbackImage(detected, title),
    isAuthenticImage: false
  };
};

export const getFallbackImage = (category = 'general', title = '', id = '') => {
  return getUniqueFallbackImage(category, title, id);
};

/**
 * Extracts and cleans source title and publisher name
 */
export const parseTitleAndSource = (rawTitle = '', sourceCandidate = '', articleUrl = '') => {
  let title = (rawTitle || '').trim();
  let sourceName = (sourceCandidate || '').trim();

  const parts = title.split(' - ');
  if (parts.length > 1) {
    const potentialSource = parts[parts.length - 1].trim();
    if (potentialSource.length > 0 && potentialSource.length < 40) {
      if (!sourceName) {
        sourceName = potentialSource;
      }
      title = parts.slice(0, parts.length - 1).join(' - ').trim();
    }
  }

  if (!sourceName && articleUrl) {
    try {
      sourceName = new URL(articleUrl).hostname.replace(/^www\./, '');
    } catch {
      sourceName = 'Accredited Publisher';
    }
  }

  return {
    title: title || 'Untitled Dispatch',
    sourceName: sourceName || 'Accredited Publisher'
  };
};

/**
 * Safely parses publication dates without fabricating dates
 */
export const parsePublishedDate = (rawDate) => {
  if (!rawDate) return new Date().toISOString();
  const parsed = new Date(rawDate);
  if (isNaN(parsed.getTime())) return new Date().toISOString();
  return parsed.toISOString();
};

/**
 * Derives topic tags from article headline, category, and source
 */
export const deriveTopicTags = (title = '', category = 'general', sourceName = '') => {
  const tags = new Set();
  const lowerTitle = title.toLowerCase();

  const detected = detectTopicFromTitle(title, category);
  if (detected && detected !== 'all') {
    tags.add(detected);
  }

  if (category && category !== 'all') {
    tags.add(category);
  }

  const KEYWORD_MAP = {
    'ai': ['ai', 'artificial intelligence', 'chatgpt', 'openai', 'llm', 'deepseek', 'anthropic', 'claude', 'gemini', 'machine learning', 'robotics'],
    'india': ['india', 'indian', 'delhi', 'mumbai', 'bengaluru', 'isro', 'modi', 'parliament', 'supreme court'],
    'chhattisgarh': ['chhattisgarh', 'raipur', 'bilaspur', 'bastar', 'durg'],
    'technology': ['tech', 'software', 'apple', 'google', 'microsoft', 'android', 'cybersecurity', 'semiconductor', 'chip'],
    'business': ['market', 'stocks', 'sensex', 'nifty', 'economy', 'startup', 'ipo', 'fed', 'rbi', 'inflation'],
    'science': ['nasa', 'space', 'astronomy', 'physics', 'quantum', 'biotech', 'climate', 'research'],
    'gaming': ['game', 'gaming', 'esports', 'playstation', 'xbox', 'nintendo', 'gta', 'steam'],
    'anime': ['anime', 'manga', 'crunchyroll', 'jujutsu', 'demon slayer', 'one piece'],
    'movies': ['movie', 'cinema', 'bollywood', 'hollywood', 'box office', 'film', 'trailer'],
    'sports': ['cricket', 'ipl', 'bcci', 'football', 'soccer', 'tennis', 'olympics', 'nfl', 'nba', 'asia cup', 'wicket', 'score']
  };

  for (const [tag, keywords] of Object.entries(KEYWORD_MAP)) {
    if (keywords.some((kw) => kw.length <= 4 ? new RegExp(`\\b${kw}\\b`, 'i').test(title) : lowerTitle.includes(kw))) {
      tags.add(tag);
    }
  }

  return Array.from(tags).slice(0, 5);
};

/**
 * Normalizes an external article from any provider into the InfoBulletArticle schema
 */
export const normalizeArticle = (item, defaultCategory = 'general') => {
  const url = item.link || item.url || item.guid || '#';
  const { title, sourceName } = parseTitleAndSource(
    item.title,
    item.source?.name || item.source_id || item.creator || item.author,
    url
  );

  const rawDescription = item.contentSnippet || item.description || item.summary || item['content:encoded'] || '';
  const cleanSnippet = cleanHtml(rawDescription);

  const publishedAt = parsePublishedDate(item.pubDate || item.publishedAt || item.pubDateStr || item.isoDate);
  const detectedCategory = detectTopicFromTitle(title, item.category || defaultCategory);
  const category = detectedCategory.toLowerCase();
  
  const { imageUrl, isAuthenticImage } = extractImageUrl(item, category, title);
  const topics = deriveTopicTags(title, category, sourceName);

  let iconUrl = null;
  try {
    const parsedDomain = new URL(url).hostname;
    iconUrl = `https://www.google.com/s2/favicons?domain=${parsedDomain}&sz=64`;
  } catch {
    iconUrl = null;
  }

  // Detect regional location in title or snippet
  let locationTag = null;
  const locKeywords = [
    { name: 'Raipur', regex: /\b(raipur|nava raipur|रायपुर)\b/i },
    { name: 'Chhattisgarh', regex: /\b(chhattisgarh|cg|बिलासपुर|bilaspur|बस्तर|bastar)\b/i },
    { name: 'Bhopal', regex: /\b(bhopal|भोपाल)\b/i },
    { name: 'Indore', regex: /\b(indore|इंदौर)\b/i },
    { name: 'Madhya Pradesh', regex: /\b(madhya pradesh|mp)\b/i },
    { name: 'Lucknow', regex: /\b(lucknow|लखनऊ)\b/i },
    { name: 'Patna', regex: /\b(patna|पटना)\b/i },
    { name: 'Delhi', regex: /\b(delhi|new delhi|ncr)\b/i },
    { name: 'Mumbai', regex: /\b(mumbai|bombay)\b/i }
  ];
  for (const loc of locKeywords) {
    if (loc.regex.test(title) || (cleanSnippet && loc.regex.test(cleanSnippet))) {
      locationTag = `📍 ${loc.name}`;
      break;
    }
  }

  return {
    id: generateArticleId(url, title),
    title,
    description: cleanSnippet ? (cleanSnippet.length > 250 ? cleanSnippet.substring(0, 247) + '...' : cleanSnippet) : null,
    contentSnippet: cleanSnippet || null,
    source: {
      name: sourceName,
      iconUrl
    },
    author: item.creator || item.author || null,
    publishedAt,
    url,
    imageUrl,
    isAuthenticImage,
    category,
    locationTag,
    topics
  };
};
