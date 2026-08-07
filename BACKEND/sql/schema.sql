-- ============================================================
-- ESPE Smart Parking — Script SQL completo para Supabase/PostgreSQL
-- Ejecutar en: Supabase → SQL Editor
-- ============================================================

-- Tipos enumerados
CREATE TYPE rol_usuario    AS ENUM ('usuario', 'administrador');
CREATE TYPE estado_espacio AS ENUM ('disponible', 'ocupado', 'reservado');
CREATE TYPE estado_reserva AS ENUM ('pendiente', 'confirmado', 'cancelado', 'finalizado');

-- Usuarios
CREATE TABLE usuarios (
  id            TEXT PRIMARY KEY,
  nombre        TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  telefono      TEXT,
  rol           rol_usuario NOT NULL DEFAULT 'usuario',
  password_hash TEXT NOT NULL,
  creado_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Áreas (zonas de parqueo)
CREATE TABLE areas (
  id          TEXT PRIMARY KEY,
  nombre      TEXT NOT NULL,
  descripcion TEXT,
  capacidad   INT  NOT NULL DEFAULT 0,
  latitud     DOUBLE PRECISION NOT NULL,
  longitud    DOUBLE PRECISION NOT NULL
);

-- Espacios (plazas individuales)
CREATE TABLE espacios (
  id      TEXT PRIMARY KEY,
  numero  TEXT NOT NULL,
  area_id TEXT NOT NULL REFERENCES areas(id) ON DELETE CASCADE,
  estado  estado_espacio NOT NULL DEFAULT 'disponible'
);

-- Reservaciones
CREATE TABLE reservaciones (
  id          TEXT PRIMARY KEY,
  usuario_id  TEXT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  espacio_id  TEXT NOT NULL REFERENCES espacios(id) ON DELETE CASCADE,
  fecha       DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin    TIME NOT NULL,
  estado      estado_reserva NOT NULL DEFAULT 'pendiente',
  creada_en   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Configuración global de reservas (una sola fila)
CREATE TABLE config_reservas (
  id            INT PRIMARY KEY DEFAULT 1,
  hora_apertura INT   NOT NULL DEFAULT 7,
  hora_cierre   INT   NOT NULL DEFAULT 17,
  dias          INT[] NOT NULL DEFAULT '{1,2,3,4,5}',
  CONSTRAINT solo_una_fila CHECK (id = 1)
);
INSERT INTO config_reservas (id) VALUES (1);

-- Índices
CREATE INDEX idx_espacios_area    ON espacios(area_id);
CREATE INDEX idx_reservas_usuario ON reservaciones(usuario_id);
CREATE INDEX idx_reservas_espacio ON reservaciones(espacio_id);

-- ============================================================
-- Datos semilla
-- ============================================================

-- Usuarios de prueba
-- Nota: los password_hash de abajo corresponden a:
--   fhallo@espe.edu.ec  → espe123
--   admin@espe.edu.ec   → admin123
-- Generados con bcrypt (salt rounds = 10).
-- Para regenerarlos: node -e "const b=require('bcryptjs'); console.log(b.hashSync('espe123',10))"
INSERT INTO usuarios (id, nombre, email, telefono, rol, password_hash) VALUES
  ('u1',     'Franklin Hallo',     'fhallo@espe.edu.ec', '0999999999', 'usuario',
   '$2a$10$uLkeFWrSTmXq.ABn6Y/BrOh6n/hvizLAuXqMtrrdZRPrF4ToQrmuO'),
  ('admin1', 'Administrador ESPE', 'admin@espe.edu.ec',  '0988888888', 'administrador',
   '$2a$10$5NZ/dmgw4psobZ00Cc3oeOAI.nbspRCad5xKvFLoI/aMUNPwOE2KC');

-- Áreas
INSERT INTO areas (id, nombre, descripcion, capacidad, latitud, longitud) VALUES
  ('A', 'Zona A', 'Frente a bloque administrativo', 8,  -0.99720, -78.58390),
  ('B', 'Zona B', 'Junto a laboratorios',           6,  -0.99800, -78.58300),
  ('C', 'Zona C', 'Cancha cubierta',                10, -0.99825, -78.58410),
  ('D', 'Zona D', 'Ingreso posterior',              4,  -0.99700, -78.58290);

-- Espacios (generados por área)
INSERT INTO espacios (id, numero, area_id, estado) VALUES
  ('A_1','1','A','disponible'),('A_2','2','A','disponible'),('A_3','3','A','disponible'),
  ('A_4','4','A','disponible'),('A_5','5','A','disponible'),('A_6','6','A','disponible'),
  ('A_7','7','A','disponible'),('A_8','8','A','disponible'),
  ('B_1','1','B','disponible'),('B_2','2','B','disponible'),('B_3','3','B','disponible'),
  ('B_4','4','B','disponible'),('B_5','5','B','disponible'),('B_6','6','B','disponible'),
  ('C_1','1','C','disponible'),('C_2','2','C','disponible'),('C_3','3','C','disponible'),
  ('C_4','4','C','disponible'),('C_5','5','C','disponible'),('C_6','6','C','disponible'),
  ('C_7','7','C','disponible'),('C_8','8','C','disponible'),('C_9','9','C','disponible'),
  ('C_10','10','C','disponible'),
  ('D_1','1','D','disponible'),('D_2','2','D','disponible'),
  ('D_3','3','D','disponible'),('D_4','4','D','disponible');
