import { createClient } from '@supabase/supabase-js';

// Centralized, lazy Supabase client for the app.
// This file must not run any network or seeding logic at import time.

let _client: any | null = null;

function resolveConfig() {
  const env: any = typeof process !== 'undefined' && process.env ? process.env : {};
  let url = env.EXPO_PUBLIC_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL;
  let anon = env.EXPO_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY;

  // Try Expo Constants extras when running in Expo/Metro.
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Constants = require('expo-constants').default;
    const extra = (Constants && (Constants.expoConfig || Constants.manifest) && (Constants.expoConfig || Constants.manifest).extra) || Constants.extra;
    if (extra) {
      url = url || extra.EXPO_PUBLIC_SUPABASE_URL;
      anon = anon || extra.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    }
  } catch (e) {
    // not running in expo; that's fine
  }

  return { url, anon };
}

export function getSupabaseConfig() {
  const { url, anon } = resolveConfig();
  return { url: url || null, hasAnonKey: Boolean(anon) };
}

export function getSupabase() {
  if (_client) return _client;
  const { url, anon } = resolveConfig();
  if (!url) throw new Error('Supabase URL is not configured. Set EXPO_PUBLIC_SUPABASE_URL in your environment.');
  if (!anon) throw new Error('Supabase anon key is not configured. Set EXPO_PUBLIC_SUPABASE_ANON_KEY in your environment.');
  _client = createClient(url, anon as string);
  return _client;
}

// Provide a `supabase` export for compatibility. It will be null until getSupabase() is called.
export let supabase: any = null;
export function initSupabase() {
  supabase = getSupabase();
  return supabase;
}

export default getSupabase;
