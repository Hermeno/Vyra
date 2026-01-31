import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { SupaUser } from '../types/supabase.types';

export function useAuth() {
  const [user, setUser] = useState<SupaUser | null>(null);

  useEffect(() => {
    const sessionPromise = supabase.auth.getSession();
    sessionPromise.then((res: any) => setUser(res?.data?.session?.user || null));

    const { data: listener } = supabase.auth.onAuthStateChange((_event: string, session: any) => {
      setUser(session?.user || null);
    });

    return () => listener?.subscription.unsubscribe();
  }, []);

  return { user };
}
