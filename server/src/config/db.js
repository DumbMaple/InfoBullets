import { getSupabaseAdmin, getSupabaseAnon, isSupabaseConfigured } from './supabase.js';

let isConnected = false;
let dbProvider = 'in-memory-fallback';

export const connectDB = async () => {
  if (!isSupabaseConfigured()) {
    console.warn('⚠️  Supabase credentials (SUPABASE_URL, SUPABASE_ANON_KEY/SUPABASE_SERVICE_ROLE_KEY) are not set in server/.env.');
    console.warn('⚠️  InfoBullets is running on the temporary in-memory fallback store. User sessions and data will reset on server restart.');
    isConnected = false;
    dbProvider = 'in-memory-fallback';
    return false;
  }

  try {
    const client = getSupabaseAdmin() || getSupabaseAnon();
    if (!client) {
      throw new Error('Supabase client could not be initialized with the provided credentials.');
    }

    // Test connectivity by querying the profiles table
    const { error } = await client.from('profiles').select('id').limit(1);

    if (error && error.code !== 'PGRST116') {
      console.warn(`⚠️  Supabase connectivity warning: ${error.message} (Code: ${error.code || 'UNKNOWN'})`);
      console.warn('⚠️  Operating with in-memory fallback store until database schema is applied.');
      isConnected = false;
      dbProvider = 'in-memory-fallback';
      return false;
    }

    isConnected = true;
    dbProvider = 'supabase-postgres';
    console.log(`✅ Supabase Connected: Successfully reached PostgreSQL instance at ${process.env.SUPABASE_URL}`);
    return true;
  } catch (error) {
    console.error(`❌ Supabase Connection Error: ${error.message}`);
    console.warn('⚠️  Continuing server launch with in-memory fallback store.');
    isConnected = false;
    dbProvider = 'in-memory-fallback';
    return false;
  }
};

export const getDbStatus = () => {
  return {
    isConnected,
    provider: dbProvider,
    mode: isConnected ? 'persistent-supabase' : 'in-memory-fallback',
    readyState: isConnected ? 1 : 0,
    readyStateText: isConnected ? 'connected' : 'disconnected'
  };
};
