import { useEffect, useState } from 'react';
import { getSupabase } from '../lib/supabase';
import type { SupaUser } from '../types/supabase.types';

export function useAuth() {
  const [user, setUser] = useState<SupaUser | null>(null);

  useEffect(() => {
    let mounted = true;
    try {
      const supabase = getSupabase();
      const sessionPromise = supabase.auth.getSession();
      sessionPromise.then((res: any) => { if (mounted) setUser(res?.data?.session?.user || null); });

      const { data: listener } = supabase.auth.onAuthStateChange((_event: string, session: any) => {
        if (mounted) setUser(session?.user || null);
      });

      return () => { mounted = false; listener?.subscription?.unsubscribe?.(); };
    } catch (e) {
      // Supabase not configured or network; return empty user and no subscription
      return () => { mounted = false; };
    }
  }, []);

  return { user };
}
