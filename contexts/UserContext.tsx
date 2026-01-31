import React, { createContext, useContext, useEffect, useState } from 'react';
import { getCurrentUser, onAuthStateChange, signOut } from '../src/services/auth.service';

type User = { id: string; name?: string; email?: string } | null;

type UserContextType = {
  user: User;
  setUser: (u: User) => void;
  clearUser: () => Promise<void>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUserState] = useState<User>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const u = await getCurrentUser();
        if (!mounted) return;
        if (u) setUserState({ id: u.id, name: (u.user_metadata && (u.user_metadata.name || u.user_metadata.nome)) || undefined, email: u.email || undefined });
      } catch (e) {
        console.warn('UserProvider: getCurrentUser failed', e);
      }
    })();

    const unsub = onAuthStateChange((event, session) => {
      try {
        const u = (session && session.user) || null;
        if (u) {
          setUserState({ id: u.id, name: (u.user_metadata && (u.user_metadata.name || u.user_metadata.nome)) || undefined, email: u.email || undefined });
        } else {
          setUserState(null);
        }
      } catch (e) {
        console.warn('onAuthStateChange handler failed', e);
      }
    });

    return () => {
      mounted = false;
      try { if (unsub) unsub(); } catch (_) {}
    };
  }, []);

  const setUser = (u: User) => {
    setUserState(u);
  };

  const clearUser = async () => {
    setUserState(null);
    try {
      await signOut();
    } catch (e) {
      console.warn('UserProvider.clearUser: signOut failed', e);
    }
  };

  return <UserContext.Provider value={{ user, setUser, clearUser }}>{children}</UserContext.Provider>;
};

export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
};

export default UserContext;
