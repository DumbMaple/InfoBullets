import Parser from 'rss-parser';
import { normalizeArticle } from '../utils/articleNormalizer.js';
import { enrichArticlesWithAuthenticImages } from './imageResolver.js';

const parser = new Parser({
  customFields: {
    item: [
      ['media:content', 'media:content'],
      ['media:thumbnail', 'media:thumbnail'],
      ['content:encoded', 'content:encoded'],
      ['enclosure', 'enclosure'],
      ['dc:creator', 'creator']
    ]
  },
  timeout: 8000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 InfoBullets/2.0'
  }
});

// Known Indian regional entities & mapping
const REGIONAL_ENTITIES = {
  raipur: { name: 'Raipur', state: 'Chhattisgarh', toiFeed: 'https://timesofindia.indiatimes.com/rssfeeds/-2128833038.cms', geoCode: 'Raipur' },
  chhattisgarh: { name: 'Chhattisgarh', state: 'Chhattisgarh', toiFeed: 'https://timesofindia.indiatimes.com/rssfeeds/-2128833038.cms', geoCode: 'Chhattisgarh' },
  bilaspur: { name: 'Bilaspur', state: 'Chhattisgarh', toiFeed: 'https://timesofindia.indiatimes.com/rssfeeds/-2128833038.cms', geoCode: 'Bilaspur' },
  bhopal: { name: 'Bhopal', state: 'Madhya Pradesh', toiFeed: 'https://timesofindia.indiatimes.com/rssfeeds/-2128838597.cms', geoCode: 'Bhopal' },
  indore: { name: 'Indore', state: 'Madhya Pradesh', toiFeed: 'https://timesofindia.indiatimes.com/rssfeeds/-2128821153.cms', geoCode: 'Indore' },
  lucknow: { name: 'Lucknow', state: 'Uttar Pradesh', toiFeed: 'https://timesofindia.indiatimes.com/rssfeeds/-2128819658.cms', geoCode: 'Lucknow' },
  patna: { name: 'Patna', state: 'Bihar', toiFeed: 'https://timesofindia.indiatimes.com/rssfeeds/-2128817995.cms', geoCode: 'Patna' }
};

// Hindi city translations
const HINDI_CITY_MAP = {
  'रायपुर': 'raipur',
  'छत्तीसगढ़': 'chhattisgarh',
  'बिलासपुर': 'bilaspur',
  'भोपाल': 'bhopal',
  'इंदौर': 'indore',
  'लखनऊ': 'lucknow',
  'पटना': 'patna'
};

/**
 * Parses user query to detect location, topic, freshness, and cleans conversational phrasing
 */
export const parseSearchIntent = (rawQuery = '') => {
  let query = rawQuery.trim();
  const lower = query.toLowerCase();

  // 1. Check for Hindi location keywords
  let detectedLocation = null;
  for (const [hiWord, enKey] of Object.entries(HINDI_CITY_MAP)) {
    if (query.includes(hiWord)) {
      detectedLocation = REGIONAL_ENTITIES[enKey];
      break;
    }
  }

  // 2. Check for English location keywords
  if (!detectedLocation) {
    for (const [key, entity] of Object.entries(REGIONAL_ENTITIES)) {
      const reg = new RegExp(`\\b${key}\\b`, 'i');
      if (reg.test(lower)) {
        detectedLocation = entity;
        break;
      }
    }
  }

  // 3. Detect freshness intent (today, yesterday, breaking, latest, now)
  const freshnessRegex = /\b(today|yesterday|latest|breaking|recent|now|current|this morning|tonight)\b/i;
  const hasFreshnessIntent = freshnessRegex.test(lower);

  // 4. Detect topic intent
  let detectedTopic = null;
  if (/\b(education|school|schools|college|colleges|exam|exams|university|students?)\b/i.test(lower)) {
    detectedTopic = 'education';
  } else if (/\b(crime|police|arrest|arrested|fir|murder|theft|court|jail|scam)\b/i.test(lower)) {
    detectedTopic = 'crime';
  } else if (/\b(politics|election|bjp|congress|minister|cm|bjp vs congress|assembly|voter)\b/i.test(lower)) {
    detectedTopic = 'politics';
  } else if (/\b(weather|rain|monsoon|temperature|heatwave|flood|air quality|pollution)\b/i.test(lower)) {
    detectedTopic = 'weather';
  } else if (/\b(sports|cricket|stadium|match|football|ranji)\b/i.test(lower)) {
    detectedTopic = 'sports';
  } else if (/\b(business|market|economy|industry|jobs|employment|startup)\b/i.test(lower)) {
    detectedTopic = 'business';
  }

  // 5. Clean conversational fillers: "What happened in Raipur?", "tell me news about...", "updates on..."
  let cleanQuery = query
    .replace(/^(what happened in|what is happening in|what's happening in|tell me about|tell me news about|updates on|show me news about|any news on|give me news about)\s+/i, '')
    .replace(/[?!.]+$/, '')
    .trim();

  if (!cleanQuery) {
    cleanQuery = detectedLocation ? detectedLocation.name : query;
  }

  return {
    rawQuery,
    cleanQuery,
    detectedLocation,
    hasFreshnessIntent,
    detectedTopic
  };
};

/**
 * Executes multi-source search optimized for regional and intent-aware queries
 */
export const executeRegionalSearch = async (rawQuery = '') => {
  const intent = parseSearchIntent(rawQuery);
  const { cleanQuery, detectedLocation, hasFreshnessIntent, detectedTopic } = intent;

  const targetFeeds = [];

  // 1. If location is detected and has a dedicated TOI feed, query it
  if (detectedLocation && detectedLocation.toiFeed) {
    targetFeeds.push({
      name: `TOI ${detectedLocation.name}`,
      url: detectedLocation.toiFeed,
      category: detectedTopic || 'india'
    });
  }

  // 2. Google News RSS search with freshness modifier
  let searchTerms = cleanQuery;
  if (hasFreshnessIntent && !searchTerms.includes('when:')) {
    searchTerms = `${searchTerms} when:2d`;
  }

  const encodedQ = encodeURIComponent(searchTerms);
  targetFeeds.push({
    name: 'Google News Search (EN)',
    url: `https://news.google.com/rss/search?q=${encodedQ}&hl=en-IN&gl=IN&ceid=IN:en`,
    category: detectedTopic || 'india'
  });

  // 3. If regional Indian location, also query Google News Hindi RSS for grassroots regional reporting
  if (detectedLocation) {
    const hindiQ = encodeURIComponent(`${detectedLocation.name} ${cleanQuery}`);
    targetFeeds.push({
      name: 'Google News Geo Hindi',
      url: `https://news.google.com/rss/headlines/section/geo/${detectedLocation.geoCode}?hl=hi&gl=IN&ceid=IN:hi`,
      category: detectedTopic || 'india'
    });
  }

  // Query feeds concurrently with individual error tolerance
  const fetchPromises = targetFeeds.map(async (feed) => {
    try {
      const parsed = await parser.parseURL(feed.url);
      if (!parsed || !Array.isArray(parsed.items)) return [];
      return parsed.items.map((item) => {
        const normalized = normalizeArticle(item, feed.category);
        if (detectedLocation) {
          normalized.locationTag = `📍 ${detectedLocation.name}`;
        }
        return normalized;
      });
    } catch {
      return [];
    }
  });

  const settled = await Promise.allSettled(fetchPromises);
  const candidateArticles = [];
  settled.forEach((res) => {
    if (res.status === 'fulfilled' && Array.isArray(res.value)) {
      candidateArticles.push(...res.value);
    }
  });

  // Score and rank candidates based on intent match
  const scoredMap = new Map();
  const lowerClean = cleanQuery.toLowerCase();
  const queryTokens = lowerClean.split(/\s+/).filter(t => t.length > 2);

  const locName = detectedLocation ? detectedLocation.name.toLowerCase() : null;
  const stateName = detectedLocation ? detectedLocation.state.toLowerCase() : null;

  candidateArticles.forEach((art) => {
    if (!art || !art.title) return;
    const titleLower = art.title.toLowerCase();
    const descLower = (art.description || art.contentSnippet || '').toLowerCase();
    const articleId = art.id || art.url;

    let score = 20; // baseline

    // 1. Headline exact phrase match
    if (titleLower.includes(lowerClean)) {
      score += 50;
    }

    // 2. Location prominence in title
    if (locName && titleLower.includes(locName)) {
      score += 35;
      art.locationTag = `📍 ${detectedLocation.name}`;
    } else if (stateName && titleLower.includes(stateName)) {
      score += 20;
      art.locationTag = `📍 ${detectedLocation.state}`;
    } else if (locName && descLower.includes(locName)) {
      score += 15;
      art.locationTag = `📍 ${detectedLocation.name}`;
    }

    // 3. Topic match
    if (detectedTopic) {
      if (titleLower.includes(detectedTopic)) score += 25;
      else if (descLower.includes(detectedTopic)) score += 10;
    }

    // 4. Query token matching
    queryTokens.forEach((tok) => {
      if (titleLower.includes(tok)) score += 10;
      else if (descLower.includes(tok)) score += 4;
    });

    // 5. Freshness boost
    if (art.publishedAt) {
      const ageHours = (Date.now() - new Date(art.publishedAt).getTime()) / (1000 * 60 * 60);
      if (ageHours <= 24) {
        score += hasFreshnessIntent ? 35 : 20;
      } else if (ageHours <= 48) {
        score += hasFreshnessIntent ? 20 : 10;
      }
    }

    // 6. Authentic photo boost
    if (art.isAuthenticImage) {
      score += 10;
    }

    // Deduplicate by clean title
    const normKey = titleLower.replace(/[^a-z0-9]/gi, '').substring(0, 40);
    if (!scoredMap.has(normKey) || scoredMap.get(normKey).score < score) {
      scoredMap.set(normKey, { article: art, score });
    }
  });

  const ranked = Array.from(scoredMap.values())
    .sort((a, b) => b.score - a.score)
    .map(item => item.article);

  // Enrich top 12 results with authentic publisher images if missing
  const topSlice = ranked.slice(0, 16);
  const enrichedArticles = await enrichArticlesWithAuthenticImages(topSlice);

  return {
    query: rawQuery,
    cleanQuery,
    intent: {
      location: detectedLocation ? detectedLocation.name : null,
      state: detectedLocation ? detectedLocation.state : null,
      freshness: hasFreshnessIntent,
      topic: detectedTopic
    },
    count: enrichedArticles.length,
    articles: enrichedArticles
  };
};

