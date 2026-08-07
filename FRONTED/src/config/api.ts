/**
 * Configuración de la URL del backend (API REST Node/Express).
 *
 * ⚠️ IMPORTANTE (Expo Go en el teléfono):
 *   `localhost` NO funciona desde el teléfono, porque apunta al propio teléfono.
 *   Debes usar la **IP local de la computadora** donde corre el backend.
 *
 *   1. Averigua tu IP local:
 *        - Windows:  ejecuta `ipconfig`  → busca "Dirección IPv4" (ej. 192.168.1.100)
 *        - Mac/Linux: ejecuta `ifconfig` o `ip addr`
 *   2. Reemplaza el valor de abajo por  http://TU_IP:3000
 *   3. El teléfono y la computadora deben estar en la MISMA red WiFi.
 *
 *   Para emulador Android puedes usar http://10.0.2.2:3000
 *   Para web (npx expo start --web) puedes usar http://localhost:3000
 */
export const API_URL = 'https://smart-parking-backend-1-mh90.onrender.com';

// export const API_URL = 'http://192.168.0.104:3000';
