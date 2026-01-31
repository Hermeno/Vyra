import { Slot } from 'expo-router';
import React from 'react';
import { StatusBar } from 'react-native';
import { UserProvider } from '../contexts/UserContext.js';
import "../global.css";

export default function RootLayout() {
  return (
    <>
      <StatusBar hidden />
      <UserProvider>
        <Slot />
      </UserProvider>
    </>
  );
}