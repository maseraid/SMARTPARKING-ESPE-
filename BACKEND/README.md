# ESPE Smart Parking — Backend

API REST con **Node.js + Express** conectada a **PostgreSQL en Supabase**.

---

## Estructura

```
BACKEND/
├── sql/
│   └── schema.sql          ← Script SQL para crear las tablas en Supabase
├── src/
│   ├── index.js            ← Servidor Express (punto de entrada)
│   ├── supabaseClient.js   ← Cliente de Supabase
│   ├── middleware/
│   │   ├── autenticar.js   ← Verifica el JWT en cada request
│   │   └── soloAdmin.js    ← Bloquea si el rol no es administrador
│   └── routes/
│       ├── auth.js         ← POST /auth/login
│       ├── usuarios.js     ← CRUD /usuarios  (solo admin)
│       ├── areas.js        ← GET/POST /areas  + capacidad + ubicación
│       ├── espacios.js     ← GET /espacios  + PUT estado
│       ├── reservaciones.js← GET/POST /reservaciones  + cancelar
│       └── config.js       ← GET/PUT /config-reservas
├── .env.example            ← Plantilla de variables de entorno
└── package.json
```

---

## Endpoints

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/auth/login` | — | Login, devuelve JWT |
| GET | `/usuarios` | admin | Listar usuarios |
| POST | `/usuarios` | admin | Crear usuario |
| PUT | `/usuarios/:id` | admin | Editar usuario |
| DELETE | `/usuarios/:id` | admin | Eliminar usuario |
| GET | `/areas` | ✅ | Listar áreas |
| POST | `/areas` | admin | Crear área (genera espacios) |
| PUT | `/areas/:id/capacidad` | admin | Cambiar capacidad |
| PUT | `/areas/:id/ubicacion` | admin | Mover pin en el mapa |
| GET | `/espacios` | ✅ | Listar espacios |
| PUT | `/espacios/:id/estado` | admin | Cambiar estado manualmente |
| GET | `/reservaciones?usuarioId=` | ✅ | Reservas del usuario |
| POST | `/reservaciones` | ✅ | Crear reserva |
| PUT | `/reservaciones/:id/cancelar` | ✅ | Cancelar reserva |
| GET | `/config-reservas` | ✅ | Leer horario de reservas |
| PUT | `/config-reservas` | admin | Actualizar horario de reservas |

---

## Pasos para poner en marcha

### 1. Crear la base de datos en Supabase

1. Crea una cuenta gratis en [supabase.com](https://supabase.com) y un proyecto nuevo.
2. Ve a **SQL Editor** y pega el contenido de `sql/schema.sql`. Ejecuta.
3. En **Project Settings → API**, copia:
   - **Project URL** → `SUPABASE_URL`
   - **service_role key** (no la anon key) → `SUPABASE_SERVICE_KEY`

### 2. Configurar variables de entorno

```bash
# Dentro de la carpeta BACKEND:
cp .env.example .env
# Edita .env con tu URL, service key y un JWT_SECRET propio
```

### 3. Instalar dependencias y arrancar

```bash
cd BACKEND
npm install
npm run dev     # desarrollo (nodemon)
# o
npm start       # producción
```

El servidor queda en `http://localhost:3000`.

### 4. Conectar el frontend

Edita `src/data/parkingService.ts` en el frontend y cambia la constante:

```ts
const API_URL = 'http://TU_IP_LOCAL:3000';
// En Android con Expo Go: usa tu IP local (no localhost)
// Ejemplo: 'http://192.168.1.100:3000'
```

---

## Contraseñas semilla

El `schema.sql` ya trae los hashes bcrypt correctos para las cuentas de prueba:

| Rol | Email | Contraseña |
|-----|-------|-----------|
| Usuario | `fhallo@espe.edu.ec` | `espe123` |
| Administrador | `admin@espe.edu.ec` | `admin123` |

Si quieres regenerarlos (o crear otros), usa:

```bash
node -e "const b=require('bcryptjs'); console.log(b.hashSync('TU_PASSWORD',10))"
```

y reemplaza el valor en el INSERT de `schema.sql`.

---

## Variables de entorno

| Variable | Descripción |
|---|---|
| `SUPABASE_URL` | URL del proyecto en Supabase |
| `SUPABASE_SERVICE_KEY` | service_role key (bypass RLS) |
| `JWT_SECRET` | Clave secreta para firmar tokens |
| `PORT` | Puerto del servidor (default: 3000) |
