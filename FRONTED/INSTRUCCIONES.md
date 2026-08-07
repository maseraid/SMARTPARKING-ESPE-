# 📋 Cómo pasar y ejecutar el proyecto — ESPE Smart Parking

Guía rápida para mover el proyecto a otra computadora, ejecutarlo, y lograr que
otro **Claude Code** lo entienda para seguir trabajando (p. ej. el backend).

---

## 🚀 Resumen en 3 pasos

1. Pasa la carpeta del proyecto **sin** `node_modules/` ni `.expo/`.
2. En la otra PC: `npm install` y luego `npx expo start --go`.
3. Para que otro Claude lo entienda: que **abra Claude Code dentro de la carpeta**
   (lee `CLAUDE.md` automáticamente y tiene todo el contexto).

---

## 📦 Parte A — Pasar el proyecto y ejecutarlo

### 1. Qué copiar y qué NO

Copia **toda la carpeta** `espe-smart-parking` **excepto** estas (son pesadas y
se regeneran solas):

- ❌ `node_modules/`
- ❌ `.expo/`

Todo lo demás **sí** se copia (`src/`, `app/`, `CLAUDE.md`, `package.json`,
`app.json`, `assets/`, etc.).

### 2. Cómo pasarlo

**Opción 1 — USB o ZIP (lo más simple y seguro):**

- Comprime la carpeta (sin `node_modules` ni `.expo`) y pásala.
- ✅ La API key del mapa viaja dentro y funciona sin reconfigurar nada.

**Opción 2 — GitHub:**

- El `.gitignore` ya excluye `node_modules/` y `.expo/`.
- ⚠️ **OJO:** `src/config/maps.ts` contiene la API key de Google Maps y **NO**
  está ignorado. Si el repositorio es **público**, la key quedaría expuesta.
  Antes de subir a un repo público: restringe la key en Google Cloud (a "Maps
  JavaScript API"), o haz el repo privado, o reemplázala por un placeholder.

### 3. En la otra PC, para que corra

**Requisitos:** Node.js 18+, conexión a internet y la app **Expo Go** en el
teléfono. (NO se necesita Android Studio ni Java.)

1. Instala **Node.js LTS (18+)** desde <https://nodejs.org> y verifica:
   ```bash
   node -v
   ```
2. Abre una terminal **dentro de la carpeta del proyecto** y ejecuta:
   ```bash
   npm install
   npx expo start --go
   ```
   > En redes restringidas (p. ej. WiFi de la universidad) usa:
   > `npx expo start --go --tunnel`
3. Escanea el **código QR** con **Expo Go** (Android) o la cámara (iOS).

### Cuentas de prueba

| Rol | Email | Contraseña |
|-----|-------|-----------|
| Usuario | `fhallo@espe.edu.ec` | `espe123` |
| Administrador | `admin@espe.edu.ec` | `admin123` |

---

## 🤖 Parte B — Que funcione en otro Claude (Claude Code)

### 1. Extraer el proyecto (dónde dejarlo)

Si te llegó un **ZIP**, haz clic derecho → **Extraer todo** y guárdalo en una
carpeta fácil de encontrar, por ejemplo:

- `C:\Proyectos\espe-smart-parking`  (o el Escritorio / Documentos)

> Importante: la carpeta correcta es la que **adentro tiene** `package.json`,
> `CLAUDE.md` y la carpeta `src`. Esa es la "raíz" del proyecto.

### 2. Instalar y abrir Claude Code

Instala **Claude Code** e inicia sesión con tu cuenta. Tienes 3 formas (usa la
que te sea más cómoda):

- **App de Claude (escritorio):** abre Claude → entra a la sección/pestaña
  **"Code"**.
- **VS Code:** instala la extensión de Claude y ábrela.
- **Terminal (CLI):** abre una terminal y escribe `claude`.

### 3. Poner la ubicación del proyecto

Tienes que apuntar Claude a la **carpeta raíz** del proyecto (la del paso 1):

- **App de Claude (Code):** botón **"Open project" / "Abrir proyecto"** y
  selecciona la carpeta `espe-smart-parking` (la que tiene `CLAUDE.md`).
- **VS Code:** `Archivo → Abrir carpeta…` y elige esa carpeta.
- **Terminal (CLI):** primero entra a la carpeta y luego abre Claude:
  ```bash
  cd C:\Proyectos\espe-smart-parking
  claude
  ```

> Cuando Claude está abierto "dentro" de esa carpeta, ya puede leer todos los
> archivos del proyecto, incluido `CLAUDE.md`.

### 4. Pedirle a Claude que analice el archivo

Claude Code suele leer `CLAUDE.md` automáticamente, pero para asegurarte,
escríbele directamente:

> **"Analiza el archivo CLAUDE.md y explícame la arquitectura y cómo implementar
> el backend y la base de datos."**

Con eso, su Claude ya tendrá todo el contexto: la arquitectura MVC, que el backend
se conecta **solo** en `src/data/parkingService.ts`, el modelo entidad-relación,
el script SQL y qué validar en el servidor.

Luego, para que lo implemente:

> **"Implementa el backend con Supabase conectándolo en `parkingService.ts`, sin
> tocar modelos, controladores ni vistas."**

---

## 🗄️ Parte C — Qué base de datos se usa y qué instalar

### Base de datos: **PostgreSQL** (SQL relacional)

Los datos son claramente relacionales (usuarios, zonas, espacios, reservas con
claves foráneas), así que se usa una base **SQL relacional**. La recomendada es
**PostgreSQL**.

### Forma recomendada: **Supabase** (PostgreSQL en la nube) — NO instalas SQL

Con Supabase **no necesitas instalar PostgreSQL ni ningún programa de SQL** en la
computadora. La base vive en la nube y se administra desde el navegador:

1. Crea una cuenta gratis en <https://supabase.com> y un **proyecto nuevo**.
2. Entra al **SQL Editor** (en el navegador) y pega el **script SQL que está en
   `CLAUDE.md`** (sección 5). Eso crea las tablas.
3. En **Project Settings → API**, copia la **URL** y la **anon key**.
4. En el proyecto frontend, lo único que se instala es el cliente de Supabase:
   ```bash
   npx expo install @supabase/supabase-js
   ```
5. Su Claude reescribe `src/data/parkingService.ts` para usar Supabase
   (todo está explicado en `CLAUDE.md`).

> ✅ Ventaja: Supabase te da la base de datos + una API automática + autenticación,
> en su capa **gratuita**, sin instalar nada de SQL en tu PC.

### Alternativa: instalar SQL localmente (solo si el curso lo exige)

Si te piden instalar la base de datos en la propia computadora:

- Descarga e instala **PostgreSQL** desde <https://www.postgresql.org/download/>
  (incluye **pgAdmin**, una interfaz gráfica para manejar la base).
- O **MySQL** + **MySQL Workbench**.
- Creas la base localmente, ejecutas el script SQL de `CLAUDE.md`, y haces una
  **API propia** (Node/Express) que el frontend consume con `fetch`.

> Esta vía requiere instalar más cosas y montar un servidor. Para un proyecto de
> universidad, **Supabase es más rápido y no necesita instalar SQL**.

### Resumen de qué se instala

| Camino | ¿Instalas SQL en tu PC? | Qué instalas |
|---|---|---|
| **Supabase (recomendado)** | ❌ No | Solo `@supabase/supabase-js` en el proyecto |
| **Local (PostgreSQL)** | ✅ Sí | PostgreSQL + pgAdmin (+ una API propia) |

---

## ⚠️ Cosas importantes

| Detalle | Qué tener en cuenta |
|---|---|
| **Historial de chat de Claude** | NO se transfiere. Cada Claude es independiente. Por eso `CLAUDE.md` es clave: reemplaza ese contexto. |
| **API key del mapa** | Viaja en `src/config/maps.ts`. Funciona en otra PC, pero su uso cuenta en TU cuenta de Google. Lo ideal es que el otro use su propia key. |
| **Datos en memoria** | Los usuarios, zonas y reservas que se crean se reinician al recargar la app — hasta que se implemente el backend. |
| **`eas.json`** | Es un archivo sobrante de una prueba; se puede borrar sin problema. |

---

## 📂 Archivos de referencia dentro del proyecto

- **`README.md`** — descripción general, cómo ejecutar y cobertura de requisitos.
- **`CLAUDE.md`** — arquitectura completa + guía de backend y base de datos
  (modelo entidad-relación, script SQL, qué validar en el servidor).
- **`INSTRUCCIONES.md`** — este archivo.
