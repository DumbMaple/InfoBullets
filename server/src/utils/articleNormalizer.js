import crypto from 'crypto';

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
  const cleaned = rawHtml
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<\/?[^>]+(>|$)/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned.length > 0 ? cleaned : null;
};

/**
 * Safely extracts authentic image URLs from RSS enclosures or media tags.
 * NOTE: Never invents fake placeholder URLs when images are absent. Returns null.
 */
export const extractImageUrl = (item) => {
  if (!item) return null;

  // 1. Enclosure image tag
  if (item.enclosure && item.enclosure.url && typeof item.enclosure.url === 'string') {
    const isImage = !item.enclosure.type || item.enclosure.type.startsWith('image/');
    if (isImage && item.enclosure.url.startsWith('http')) {
      return item.enclosure.url;
    }
  }

  // 2. Media content (media:content / media:thumbnail)
  if (item['media:content'] && item['media:content'].$ && item['media:content'].$.url) {
    const url = item['media:content'].$.url;
    if (typeof url === 'string' && url.startsWith('http')) return url;
  }
  if (item['media:thumbnail'] && item['media:thumbnail'].$ && item['media:thumbnail'].$.url) {
    const url = item['media:thumbnail'].$.url;
    if (typeof url === 'string' && url.startsWith('http')) return url;
  }

  // 3. Embedded <img> in content or description
  const content = item['content:encoded'] || item.content || item.description || '';
  if (typeof content === 'string') {
    const imgMatch = content.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
    if (imgMatch && imgMatch[1]) {
      const candidate = imgMatch[1];
      // Filter out tracking pixels / spacer GIFs
      if (!candidate.includes('feedburner') && !candidate.includes('spacer') && !candidate.includes('1x1')) {
        return candidate;
      }
    }
  }

  // No authentic image found: safely return null (Never fabricate an image URL)
  return null;
};

/**
 * Extracts and cleans source title and publisher name
 * Google News RSS titles commonly format as: "Headline - Source Name"
 */
export const parseTitleAndSource = (rawTitle = '', sourceCandidate = '', articleUrl = '') => {
  let title = (rawTitle || '').trim();
  let sourceName = (sourceCandidate || '').trim();

  const parts = title.split(' - ');
  if (parts.length > 1) {
    const potentialSource = parts[parts.length - 1].trim();
    if (potentialSource.length > 0 && potentialSource.length < 35) {
      if (!sourceName) {
        sourceName = potentialSource;
      }
      title = parts.slice(0, parts.length - 1).join(' - ').trim();
    }
  }

  // Fallback: If source is still missing, derive domain name safely from canonical link
  if (!sourceName && articleUrl) {
    try {
      sourceName = new URL(articleUrl).hostname.replace(/^www\./, '');
    } catch {
      sourceName = 'Accredited Wire';
    }
  }

  return {
    title: title || 'Untitled Story',
    sourceName: sourceName || 'Accredited Wire'
  };
};

/**
 * Safely parses publication dates without fabricating dates
 */
export const parsePublishedDate = (rawDate) => {
  if (!rawDate) return null;
  const parsed = new Date(rawDate);
  if (isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
};

/**
 * Normalizes an external article from any provider into the InfoBulletArticle schema
 */
export const normalizeArticle = (item, defaultCategory = 'general') => {
  const url = item.link || item.url || item.guid || '#';
  const { title, sourceName } = parseTitleAndSource(
    item.title,
    item.source?.name || item.creator || item.author,
    url
  );

  const rawDescription = item.contentSnippet || item.description || item.summary || item['content:encoded'] || '';
  const cleanSnippet = cleanHtml(rawDescription);

  const publishedAt = parsePublishedDate(item.pubDate || item.publishedAt || item.isoDate);
  const category = (item.category || defaultCategory).toLowerCase();
  const imageUrl = extractImageUrl(item);

  // Favicon approximation from canonical publisher URL
  let iconUrl = null;
  try {
    const parsedDomain = new URL(url).hostname;
    iconUrl = `https://www.google.com/s2/favicons?domain=${parsedDomain}&sz=64`;
  } catch {
    iconUrl = null;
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
    imageUrl, // String if authentic image was found, null otherwise
    category
  };
};
