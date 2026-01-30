import { Slot } from 'expo-router';
import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { UserProvider } from '../contexts/UserContext.js';
import "../global.css";
import { initDB } from '../services/sqlite.js';

export default function RootLayout() {
  useEffect(() => {
    initDB().catch((err) => {
      console.error('Failed to initialize local database', err);
    });
  }, []);

  return (
    <>
      <StatusBar hidden />
      <UserProvider>
        <Slot />
      </UserProvider>
    </>
  );
}