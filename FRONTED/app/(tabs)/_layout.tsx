import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthController } from '../../src/controllers/useAuthController';
import { Colors } from '../../src/theme/colors';

/**
 * Navegación por pestañas inferiores (patrón BottomNavigationBar del Lab 2).
 * Secciones: Mapa, Reservar, Mis reservas y —solo para administradores—
 * Administración. La pestaña Admin se OCULTA por completo si el usuario no es
 * admin (no la ve ni puede navegar a ella); además AdminView mantiene el
 * bloqueo por rol como segunda barrera de seguridad.
 */
export default function TabsLayout() {
  const { esAdmin } = useAuthController();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primario,
        tabBarInactiveTintColor: Colors.textoTenue,
        tabBarStyle: {
          backgroundColor: Colors.superficie,
          borderTopColor: Colors.borde,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="mapa"
        options={{
          title: 'Mapa',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="map" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="reservar"
        options={{
          title: 'Reservar',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="reservas"
        options={{
          title: 'Mis reservas',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: 'Admin',
          // href: null oculta la pestaña del tab bar y bloquea su navegación
          // para quienes no son administradores.
          href: esAdmin ? undefined : null,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
