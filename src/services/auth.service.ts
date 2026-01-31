import { getSupabase } from '../lib/supabase';

function normalizeError(e: any) {
  if (!e) return new Error('Unknown error');
  if (e && e.name === 'AuthRetryableFetchError') {
    return new Error('Network request failed. Check device network connectivity and that the Supabase URL is reachable.');
  }
  if (e && typeof e.message === 'string') return new Error(e.message);
  if (typeof e === 'string') return new Error(e);
  return new Error('An unexpected error occurred');
}

async function ensureUniqueUsername(supabase: any, base: string) {
  let candidate = base.slice(0, 30);
  for (let i = 0; i < 6; i++) {
    try {
      const { data, error } = await supabase.from('profiles').select('id').eq('username', candidate).limit(1).maybeSingle();
      if (error) {
        // query failed for some reason; return candidate as best-effort
        return candidate;
      }
      if (!data) return candidate;
      // exists, create new candidate
      candidate = `${base}-${Math.floor(Math.random() * 9000) + 1000}`.slice(0, 30);
    } catch (err) {
      return candidate;
    }
  }
  return candidate;
}

export async function signUp(email: string, password: string, name?: string, username?: string): Promise<{ user?: any; profile?: any; error?: string }>{
  try {
    const supabase = getSupabase();

    const res = await supabase.auth.signUp({ email, password });
    if (res.error) {
      throw res.error;
    }

    const user = (res as any).data?.user ?? (res as any).user ?? null;
    if (!user) return { error: 'Signup succeeded but no user was returned by Supabase.' };

    // determine username
    let base = username && username.trim() ? username.trim() : (name && name.trim() ? name.trim().split(' ')[0] : (email.split('@')[0] || 'user'));
    base = base.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/gi, '-').replace(/(^-|-$)/g, '').slice(0, 30);
    const uniqueUsername = await ensureUniqueUsername(supabase, base);

    // insert profile
    try {
      const { data: profileData, error: profileError } = await supabase.from('profiles').insert({ id: user.id, name: name || null, username: uniqueUsername }).select().single();
      if (profileError) {
        // RLS or other permission problems can cause this; return user with warning
        return { user, profile: null, error: 'Profile creation failed: ' + (profileError.message || String(profileError)) };
      }

      return { user, profile: profileData };
    } catch (profileErr: any) {
      return { user, profile: null, error: 'Profile creation failed: ' + (profileErr?.message || String(profileErr)) };
    }
  } catch (e: any) {
    throw normalizeError(e);
  }
}

export async function signIn(email: string, password: string): Promise<{ user?: any; session?: any }>{
  try {
    const supabase = getSupabase();
    const res = await supabase.auth.signInWithPassword({ email, password });
    if (res.error) throw res.error;
    const user = (res as any).data?.user ?? (res as any).user ?? null;
    const session = (res as any).data?.session ?? (res as any).session ?? null;
    return { user, session };
  } catch (e: any) {
    throw normalizeError(e);
  }
}

export async function signOut(): Promise<boolean> {
  try {
    const supabase = getSupabase();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return true;
  } catch (e: any) {
    throw normalizeError(e);
  }
}

export async function getCurrentUser(): Promise<{ user: any | null; profile: any | null }>{
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      console.warn('getCurrentUser: auth.getUser error', error);
      return { user: null, profile: null };
    }
    const user = (data && (data.user)) || null;
    if (!user) return { user: null, profile: null };

    try {
      const { data: profile, error: pErr } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (pErr) {
        console.warn('getCurrentUser: profile query failed', pErr);
        return { user, profile: null };
      }
      return { user, profile: profile ?? null };
    } catch (pe) {
      console.warn('getCurrentUser: profile fetch exception', pe);
      return { user, profile: null };
    }
  } catch (e) {
    console.warn('getCurrentUser error', e);
    return { user: null, profile: null };
  }
}

export function onAuthStateChange(callback: (event: string, session: any) => void) {
  const supabase = getSupabase();
  const sub = supabase.auth.onAuthStateChange((event: string, session: any) => {
    try {
      callback(event, session);
    } catch (err) {
      console.warn('onAuthStateChange callback error', err);
    }
  });

  return () => {
    try {
      (sub as any)?.data?.subscription?.unsubscribe?.();
    } catch (e) {
      // best-effort
    }
  };
}
