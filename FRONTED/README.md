# ESPE Smart Parking — Primer Avance (Frontend)

Aplicación móvil de **estacionamiento inteligente** para la Universidad de las
Fuerzas Armadas ESPE — **Sede Latacunga, Campus Belisario Quevedo**. Permite
ubicar las zonas de parqueo en un **mapa**, ver **qué espacios están disponibles,
ocupados o reservados** (estado reportado por sensores), **generar reservas** con
horario controlado, y que el **administrador** gestione usuarios, zonas y reglas.

> **Alcance de este avance:** solo **frontend**. Los datos provienen de
> _mock data_ en memoria (`src/data/mockData.ts`) y se reinician al recargar. La
> app ya está preparada para conectarse a un backend real (PostgreSQL/Supabase o
> Firebase) cambiando **un solo archivo**: `src/data/parkingService.ts`. La guía
> completa de backend y base de datos está en **`CLAUDE.md`**.

**Autor:** Franklin Hallo · **NRC:** 31412
**Tecnologías:** React Native · Expo (Expo Router) · TypeScript · Google Maps (JavaScript API vía WebView)

---

## Arquitectura — Modelo · Vista · Controlador (MVC)

El proyecto separa de forma estricta las tres capas:

| Capa | Carpeta | Qué contiene |
|------|---------|--------------|
| **Modelo** | `src/models/` | Clases TypeScript (`Usuario`, `Area`, `Espacio`, `Reservacion`) con `fromJSON`/`toJSON`, espejo del formato de la base de datos. |
| **Vista** | `src/views/` | Pantallas (componentes React). Solo dibujan y reciben datos/acciones de los controladores. No tienen lógica de negocio. |
| **Controlador** | `src/controllers/` | Hooks (`useAuthController`, `useAreasController`, `useEspaciosController`, `useReservasController`) que orquestan la lógica y exponen datos/acciones a las vistas. |

Piezas de apoyo:

- **`src/data/parkingService.ts`** — Capa de acceso a datos (**la "costura" hacia el
  backend**). Es el **único** archivo que se modifica para conectar el servidor real.
- **`src/context/ParkingContext.tsx`** — Estado global (la "base de datos" en
  memoria durante la sesión) + manejo de `cargando` y `error`.
- **`src/components/`** — Componentes reutilizables (header, badges, celda de
  espacio, leyenda, tarjeta de zona).
- **`src/theme/`** — Paleta de colores ESPE y estilos globales.
- **`app/`** — Rutas de Expo Router. Son envoltorios delgados que renderizan las
  vistas de `src/views/`, para no mezclar el ruteo con la capa Vista.

**Flujo:** `Vista → Controlador → parkingService → (mock hoy / backend mañana)`.
Las vistas y los controladores **nunca** se enteran de si los datos vienen de
memoria o de Firebase.

---

## Estructura de carpetas

```
espe-smart-parking/
├── app/                          # Rutas (Expo Router)
│   ├── _layout.tsx               # Stack raíz + ParkingProvider + SafeArea
│   ├── index.tsx                 # Login (pantalla inicial)
│   └── (tabs)/                   # Navegación inferior (BottomNavigationBar)
│       ├── _layout.tsx           # Pestañas: Mapa / Reservar / Mis reservas / Admin
│       ├── mapa.tsx
│       ├── reservar.tsx
│       ├── reservas.tsx
│       └── admin.tsx
├── src/
│   ├── models/                   # MODELO
│   │   ├── enums.ts              # EstadoEspacio, EstadoReserva, Rol
│   │   ├── Usuario.ts
│   │   ├── Area.ts
│   │   ├── Espacio.ts
│   │   ├── Reservacion.ts
│   │   └── index.ts
│   ├── views/                    # VISTA
│   │   ├── LoginView.tsx
│   │   ├── MapaView.tsx
│   │   ├── ReservarView.tsx
│   │   ├── MisReservasView.tsx
│   │   └── AdminView.tsx
│   ├── controllers/              # CONTROLADOR
│   │   ├── useAuthController.ts
│   │   ├── useAreasController.ts
│   │   ├── useEspaciosController.ts
│   │   └── useReservasController.ts
│   ├── data/
│   │   ├── mockData.ts           # Datos semilla (zonas, espacios, usuarios)
│   │   └── parkingService.ts     # ← COSTURA HACIA EL BACKEND
│   ├── context/
│   │   └── ParkingContext.tsx    # Estado global
│   ├── components/               # Componentes reutilizables
│   └── theme/                    # Colores y estilos
├── assets/                       # Íconos de la app
├── app.json
├── package.json
└── tsconfig.json
```

---

## Cómo ejecutar

**Requisitos:** Node.js 18+ y la app **Expo Go** en tu teléfono (o un emulador).

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo (modo Expo Go)
npx expo start --go
#   En redes restringidas (p. ej. WiFi de la universidad): agrega --tunnel
```

Luego escanea el **código QR** con Expo Go (Android) o con la cámara (iOS).

### Cuentas de prueba (login con contraseña)

| Rol | Email | Contraseña |
|-----|-------|-----------|
| Usuario | `fhallo@espe.edu.ec` | `espe123` |
| Administrador | `admin@espe.edu.ec` | `admin123` |

La pestaña **Admin** solo es **visible para administradores** (se oculta a los
usuarios normales). Dentro, el admin gestiona usuarios, zonas, ubicaciones y el
horario de reservas.

---

## Mapa (Google Maps vía WebView)

- El mapa usa la **Maps JavaScript API** de Google renderizada dentro de un
  `WebView` (`react-native-webview`), por eso **funciona en Expo Go** sin
  compilación nativa. La API key está en `src/config/maps.ts`.
- Requiere tener habilitada **"Maps JavaScript API"** en Google Cloud (con
  facturación activa, dentro de la capa gratuita).
- **Alternativa libre:** OpenStreetMap + Leaflet (sin key ni facturación) — el
  componente `MapaCampus.tsx` puede usar cualquiera de los dos enfoques.
- La ubicación del campus está en `src/data/mockData.ts` → `ESPE_CENTRO`
  (**Belisario Quevedo, Latacunga**: lat `-0.99763`, lng `-78.58353`). El admin
  también puede mover/crear zonas tocando el mapa desde la pantalla de
  Administración.

---

## Conectar el backend (siguiente avance)

Toda la comunicación con datos pasa por **`src/data/parkingService.ts`**. Para
conectar el servidor real **solo se cambia el cuerpo de esas funciones** (de leer
arreglos en memoria a consultar la base de datos). **Los modelos, controladores y
vistas no se tocan.** La guía completa —base de datos recomendada (PostgreSQL vía
Supabase), modelo entidad-relación, script SQL y qué validar en el servidor—
está en **`CLAUDE.md`**.

Ejemplo del cambio que tocará hacer:

```ts
// HOY (mock):
async obtenerAreas(): Promise<Area[]> {
  return delay(_areas.map((a) => Area.fromJSON(a)));
}

// MAÑANA (backend real, p. ej. Firestore):
async obtenerAreas(): Promise<Area[]> {
  const snap = await getDocs(collection(db, 'areas'));
  return snap.docs.map((d) => Area.fromJSON({ id: d.id, ...d.data() }));
}
```

---

## Cobertura de requerimientos

| Requerimiento | Dónde se implementa |
|---------------|---------------------|
| Ubicación de parqueadero y ver disponibilidad | `MapaView` + `useAreasController` |
| Mapa de parqueaderos | `MapaView` → `MapaCampus` (Google Maps en WebView, marcador por zona) |
| Generar reserva | `ReservarView` + `useReservasController` |
| Login con contraseña | `LoginView` + `useAuthController` |
| Horario de reserva (07:00–17:00, L–V) editable por admin | `ReservarView` valida · `ConfiguracionReservas` edita |
| Admin ubica/crea zonas en el mapa | `UbicacionZonas` + `MapaSelector` |
| Gestión de usuarios (CRUD) por el admin | `GestionUsuarios` + `useUsuariosController` |
| Sensores: reservado vs. ocupado | `Espacio.estado` (3 estados) + `EspacioCelda` (semáforo) |
| Gestión de reservas | `MisReservasView` (activas, historial, cancelar) |
| Administración de capacidad por área | `AdminView` + `useAreasController` (rol admin) |
| Pestaña Admin oculta a usuarios | `app/(tabs)/_layout.tsx` (`href` según rol) |
| Arquitectura MVC | `src/models` · `src/views` · `src/controllers` |
