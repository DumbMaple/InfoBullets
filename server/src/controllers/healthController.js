import { getDbStatus } from '../config/db.js';
import { isSupabaseConfigured } from '../config/supabase.js';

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
      inAppNotifications: 'active'
    }
  });
};
