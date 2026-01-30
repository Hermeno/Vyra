import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import "../global.css";
import { initDB } from '../services/sqlite';

export default function RootLayout() {
  useEffect(() => {
    // Initialize local SQLite database and tables on app startup
    initDB().catch((err) => {
      // eslint-disable-next-line no-console
      console.error('Failed to initialize local database', err);
    });
  }, []);

  return (
    <>
      <StatusBar style="light" backgroundColor="#F94141" translucent={false} />

      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#F94141",
          },
          headerTintColor: "#fff",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    </>
  );
}
