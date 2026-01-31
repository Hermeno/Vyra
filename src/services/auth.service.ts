import { supabase } from '../lib/supabase';
import type { SupaUser } from '../types/supabase.types';

export async function signUp(email: string, password: string) {
  const res = await supabase.auth.signUp({ email, password });
  if (res.error) throw res.error;
  return res.data;
}

export async function signIn(email: string, password: string) {
  const res = await supabase.auth.signInWithPassword({ email, password });
  if (res.error) throw res.error;
  return res.data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  return true;
}

export async function getCurrentUser(): Promise<SupaUser | null> {
  try {
    const { data } = await supabase.auth.getUser();
    return data?.user ?? null;
  } catch (e) {
    console.warn('getCurrentUser error', e);
    return null;
  }
}

export function onAuthStateChange(callback: (event: string, session: any) => void) {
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
