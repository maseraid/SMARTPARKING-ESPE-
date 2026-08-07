# 🚗 ESPE Smart Parking

Sistema inteligente de gestión de estacionamientos desarrollado para la **Universidad de las Fuerzas Armadas ESPE — Sede Latacunga, Campus Belisario Quevedo**.

La aplicación permite a estudiantes y administradores gestionar espacios de parqueo mediante un sistema móvil que integra visualización de zonas en un mapa, disponibilidad de espacios, reservas con horarios definidos y administración del estacionamiento.

El proyecto está compuesto por una aplicación móvil desarrollada con **React Native + Expo** y una API REST desarrollada con **Node.js + Express**, conectada a una base de datos **PostgreSQL mediante Supabase**.

---

# 📌 Descripción del proyecto

ESPE Smart Parking busca solucionar la dificultad de encontrar espacios disponibles dentro del campus universitario mediante una plataforma que permita:

- Visualizar las zonas de parqueadero disponibles.
- Consultar el estado de los espacios (disponible, ocupado o reservado).
- Realizar reservas de espacios de estacionamiento.
- Gestionar usuarios y permisos.
- Administrar zonas de parqueo, capacidad y ubicación en el mapa.
- Configurar reglas y horarios de reservas.

El sistema cuenta con dos tipos principales de usuarios:

### 👤 Usuario

Puede:

- Iniciar sesión.
- Consultar zonas de parqueo.
- Visualizar disponibilidad de espacios.
- Crear reservaciones.
- Consultar y cancelar sus reservas.

### 🛠️ Administrador

Puede:

- Gestionar usuarios.
- Crear y modificar zonas de parqueo.
- Cambiar capacidad de áreas.
- Actualizar ubicaciones en el mapa.
- Modificar horarios permitidos para reservas.
- Cambiar manualmente estados de espacios.

---

# 🏗️ Arquitectura del sistema

El proyecto utiliza una arquitectura cliente-servidor:

```
                 ┌─────────────────────┐
                 │  Aplicación móvil   │
                 │ React Native + Expo │
                 └──────────┬──────────┘
                            │
                            │ HTTP REST API
                            │ JWT Authentication
                            │
                 ┌──────────▼──────────┐
                 │ Backend Node.js     │
                 │ Express             │
                 └──────────┬──────────┘
                            │
                            │
                 ┌──────────▼──────────┐
                 │ PostgreSQL          │
                 │ Supabase            │
                 └─────────────────────┘
```

---

# 📱 Frontend

## Tecnologías utilizadas

- React Native
- Expo
- Expo Router
- TypeScript
- Google Maps JavaScript API mediante WebView

## Arquitectura interna

El frontend implementa una separación basada en el patrón **MVC (Modelo - Vista - Controlador)**.

```
src/
├── models/
│   └── Entidades del sistema
│
├── views/
│   └── Pantallas de la aplicación
│
├── controllers/
│   └── Lógica de interacción
│
├── data/
│   └── Comunicación con backend
│
├── components/
│   └── Componentes reutilizables
│
└── theme/
    └── Estilos globales
```

Flujo de información:

```
Vista
 ↓
Controlador
 ↓
parkingService
 ↓
Backend / Base de datos
```

El archivo:

```
src/data/parkingService.ts
```

funciona como capa de comunicación con los datos, permitiendo cambiar entre datos locales y backend real sin modificar las vistas ni controladores.

---

# 🖥️ Backend

## Tecnologías utilizadas

- Node.js
- Express.js
- PostgreSQL
- Supabase
- JWT
- bcrypt

## Funciones principales

El backend proporciona una API REST encargada de:

- Autenticación de usuarios.
- Gestión de usuarios.
- Administración de áreas de parqueo.
- Control de espacios disponibles.
- Gestión de reservas.
- Configuración de horarios.

---

# 🔐 Seguridad

El sistema implementa:

- Autenticación mediante JWT.
- Protección de rutas privadas.
- Control de permisos mediante roles.
- Cifrado de contraseñas utilizando bcrypt.

Roles disponibles:

| Rol | Permisos |
|---|---|
| Usuario | Consultar espacios y realizar reservas |
| Administrador | Gestión completa del sistema |

---

# 🗺️ Sistema de mapas

La aplicación utiliza mapas para representar las zonas de parqueo del campus.

Características:

- Visualización de áreas disponibles.
- Marcadores por zona.
- Ubicación geográfica del parqueadero.
- Administración de posiciones mediante mapa.

Ubicación configurada:

```
Campus Belisario Quevedo
Latacunga - Ecuador

Latitud:
-0.99763

Longitud:
-78.58353
```

---

# 📂 Estructura del proyecto

```
SMARTPARKING-ESPE/

├── FRONTED/
│   ├── app/
│   ├── src/
│   ├── assets/
│   └── package.json
│
├── BACKEND/
│   ├── src/
│   ├── sql/
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

# ⚙️ Instalación y ejecución

## Requisitos

- Node.js 18+
- npm
- Expo Go o emulador Android/iOS
- Cuenta en Supabase

---

# Ejecutar Backend

Ingresar a la carpeta:

```bash
cd BACKEND
```

Instalar dependencias:

```bash
npm install
```

Crear archivo de variables:

```bash
cp .env.example .env
```

Configurar:

```
SUPABASE_URL=
SUPABASE_SERVICE_KEY=
JWT_SECRET=
PORT=3000
```

Ejecutar:

```bash
npm run dev
```

Servidor disponible:

```
http://localhost:3000
```

---

# Ejecutar Frontend

Ingresar a la carpeta:

```bash
cd FRONTED
```

Instalar dependencias:

```bash
npm install
```

Ejecutar Expo:

```bash
npx expo start --go
```

Escanear el código QR utilizando Expo Go.

---

# 👥 Usuarios de prueba

| Rol | Email | Contraseña |
|-|-|-|
| Usuario | fhallo@espe.edu.ec | espe123 |
| Administrador | admin@espe.edu.ec | admin123 |

---

# 🔌 Comunicación Frontend - Backend

El frontend consume los servicios proporcionados por la API REST.

Principales módulos:

| Función | Endpoint |
|-|-|
| Login | POST `/auth/login` |
| Usuarios | `/usuarios` |
| Áreas | `/areas` |
| Espacios | `/espacios` |
| Reservas | `/reservaciones` |
| Configuración | `/config-reservas` |

La autenticación utiliza tokens JWT enviados en cada solicitud protegida.

---

# 🚀 Funcionalidades implementadas

✅ Inicio de sesión  
✅ Control de roles  
✅ Visualización de parqueaderos en mapa  
✅ Consulta de disponibilidad  
✅ Gestión de espacios  
✅ Creación de reservas  
✅ Cancelación de reservas  
✅ Administración de usuarios  
✅ Gestión de zonas de parqueo  
✅ Configuración de horarios  

---

# 👨‍💻 Autores

Proyecto desarrollado para la asignatura de Aplicaciones Móviles.

**Universidad de las Fuerzas Armadas ESPE**

---

# 📄 Licencia

Proyecto académico desarrollado con fines educativos.
