import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { signOut as firebaseSignOut, onAuthStateChangedListener } from '../src/services/firebaseAuth.service';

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
        // Try to recover local firebase uid first
        const localId = await SecureStore.getItemAsync('local_user_id');
        if (localId) {
          setUserState({ id: localId, name: undefined, email: undefined });
          return;
        }
      } catch (e) {
        console.warn('UserProvider: local recovery failed', e);
      }
    })();

    const unsub = onAuthStateChangedListener(async (fbUser) => {
      try {
        if (!fbUser) {
          (async () => { try { await SecureStore.deleteItemAsync('local_user_id'); } catch (_) {} })();
          setUserState(null);
          return;
        }

        // Without Supabase: use Firebase user info and persist uid locally
        try {
          try { await SecureStore.setItemAsync('local_user_id', fbUser.uid); } catch (_) {}
          setUserState({ id: fbUser.uid, name: fbUser.displayName || undefined, email: fbUser.email || undefined });
        } catch (e) {
          setUserState({ id: fbUser.uid, name: fbUser.displayName || undefined, email: fbUser.email || undefined });
        }
      } catch (e) {
        console.warn('onAuthStateChanged handler failed', e);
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
      await firebaseSignOut();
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
