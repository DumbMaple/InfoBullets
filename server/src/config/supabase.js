import { createClient } from '@supabase/supabase-js';

const getSupabaseUrl = () => {
  let url = process.env.SUPABASE_URL?.trim();
  if (url) {
    url = url.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
  }
  return url;
};
const getSupabaseAnonKey = () => process.env.SUPABASE_ANON_KEY?.trim();
const getSupabaseServiceRoleKey = () => process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

export const isSupabaseConfigured = () => {
  const url = getSupabaseUrl();
  const key = getSupabaseServiceRoleKey() || getSupabaseAnonKey();
  return Boolean(url && key);
};

/**
 * Admin client initialized with the SERVICE_ROLE_KEY.
 * Used strictly on the backend for administrative operations and system tasks
 * (e.g., dispatching topic notifications to subscribers, system health checks).
 * NEVER expose this instance or key to the client or in API responses.
 */
let adminClientInstance = null;
export const getSupabaseAdmin = () => {
  if (!isSupabaseConfigured()) return null;
  if (!adminClientInstance) {
    const url = getSupabaseUrl();
    const key = getSupabaseServiceRoleKey() || getSupabaseAnonKey();
    adminClientInstance = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  }
  return adminClientInstance;
};

/**
 * Public/Anon client initialized with SUPABASE_ANON_KEY.
 */
let anonClientInstance = null;
export const getSupabaseAnon = () => {
  if (!isSupabaseConfigured()) return null;
  if (!anonClientInstance) {
    const url = getSupabaseUrl();
    const key = getSupabaseAnonKey() || getSupabaseServiceRoleKey();
    anonClientInstance = createClient(url, key, {
      auth: {
        persistSession: false
      }
    });
  }
  return anonClientInstance;
};

/**
 * User-scoped Supabase Client.
 * Attaches the user's JWT access token to requests so Postgres Row Level Security (RLS)
 * automatically validates and enforces auth.uid() = user_id on every query.
 */
export const createUserClient = (token) => {
  if (!isSupabaseConfigured()) return null;
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey() || getSupabaseServiceRoleKey();
  return createClient(url, key, {
    auth: {
      persistSession: false
    },
    global: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  });
};
