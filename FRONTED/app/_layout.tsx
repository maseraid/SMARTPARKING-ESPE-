import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ParkingProvider } from '../src/context/ParkingContext';

/**
 * Layout raíz de la app.
 * Envuelve TODO en el ParkingProvider (estado global) y SafeAreaProvider.
 * Define un Stack con dos destinos: el login (index) y el grupo de pestañas.
 */
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ParkingProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </ParkingProvider>
    </SafeAreaProvider>
  );
}
