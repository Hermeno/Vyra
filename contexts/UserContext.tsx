import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState } from 'react';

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
    // load persisted user from SecureStore (best-effort)
    (async () => {
      try {
        const id = await SecureStore.getItemAsync('usuarioId');
        const nome = await SecureStore.getItemAsync('nome');
        const email = await SecureStore.getItemAsync('email');
        if (id) {
          setUserState({ id, name: nome || undefined, email: email || undefined });
        }
      } catch (err) {
        console.warn('UserProvider: failed to read SecureStore', err);
      }
    })();
  }, []);

  const setUser = (u: User) => {
    setUserState(u);
    // persist best-effort
    (async () => {
      try {
        if (u) {
          await SecureStore.setItemAsync('usuarioId', u.id);
          if (u.name) await SecureStore.setItemAsync('nome', u.name);
          if (u.email) await SecureStore.setItemAsync('email', u.email);
        }
      } catch (e) {
        console.warn('UserProvider: failed to persist user', e);
      }
    })();
  };

  const clearUser = async () => {
    setUserState(null);
    try {
      await SecureStore.deleteItemAsync('token');
      await SecureStore.deleteItemAsync('usuarioId');
      await SecureStore.deleteItemAsync('nome');
      await SecureStore.deleteItemAsync('email');
    } catch (e) {
      console.warn('UserProvider: failed to clear SecureStore', e);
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
