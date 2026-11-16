import { getDbStatus } from '../config/db.js';
import { isSupabaseConfigured } from '../config/supabase.js';
import { geminiService } from '../services/geminiService.js';
import { NewsDataNewsProvider } from '../services/providers/NewsDataNewsProvider.js';

const newsDataProvider = new NewsDataNewsProvider();

export const getHealth = (req, res) => {
  const dbStatus = getDbStatus();

  res.status(200).json({
    status: 'ok',
    service: 'InfoBullets API',
    version: '1.2.0',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    database: {
      isConnected: dbStatus.isConnected,
      provider: dbStatus.provider,
      mode: dbStatus.mode,
      readyState: dbStatus.readyStateText,
      ...(!dbStatus.isConnected && {
        notice: isSupabaseConfigured()
          ? 'Supabase credentials detected, but schema verification pending (profiles table missing).'
          : 'Supabase credentials absent. Running on in-memory fallback store.'
      })
    },
    features: {
      newsIngestion: 'active',
      topicSubscriptions: dbStatus.isConnected ? 'persistent-supabase' : 'in-memory',
      communityVotes: dbStatus.isConnected ? 'persistent-supabase' : 'in-memory',
      userBookmarks: dbStatus.isConnected ? 'persistent-supabase' : 'in-memory',
      inAppNotifications: 'active',
      geminiAI: geminiService.isConfigured() ? 'configured' : 'unconfigured',
      newsDataAPI: newsDataProvider.isEnabled() ? 'configured' : 'unconfigured'
    }
  });
};

export const getProviderHealth = async (req, res) => {
  try {
    const [geminiRes, newsDataRes] = await Promise.allSettled([
      geminiService.testConnection(),
      newsDataProvider.testConnection()
    ]);

    const gemini = geminiRes.status === 'fulfilled'
      ? geminiRes.value
      : { configured: false, working: false, error: geminiRes.reason?.message };

    const newsData = newsDataRes.status === 'fulfilled'
      ? newsDataRes.value
      : { configured: false, working: false, error: newsDataRes.reason?.message };

    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      providers: {
        rss: {
          configured: true,
          working: true,
          provider: 'RssNewsProvider',
          status: 'active',
          feedCount: 28,
          description: 'Resilient publisher RSS streams (TOI, NDTV, BBC, Wired, Google News)'
        },
        gemini,
        newsdata: newsData
      }
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: err.message
    });
  }
};

