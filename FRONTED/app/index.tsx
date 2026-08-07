import React from 'react';
import { LoginView } from '../src/views/LoginView';

/**
 * Ruta inicial "/": pantalla de login.
 * Tras autenticarse, LoginView redirige a /(tabs)/mapa.
 */
export default function Index() {
  return <LoginView />;
}
