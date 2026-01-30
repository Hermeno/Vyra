import { Stack } from 'expo-router';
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
        <Stack 
          screenOptions={({
            headerStyle: {
              backgroundColor: "#ffffff",   // cor do header
              height: 50,                   // define altura menor (default ~80 no iOS)
              shadowColor: "transparent",   // remove linha/sombra no iOS
              elevation: 0,                 // remove sombra no Android
            },
            headerTintColor: "#fff",
            headerTitleStyle: {
              fontWeight: "bold",
            },
            headerShadowVisible: false,  // remove a sombra no iOS (React Navigation 6+)
          } as any)}
        />
      </UserProvider>
    </>
  );
}