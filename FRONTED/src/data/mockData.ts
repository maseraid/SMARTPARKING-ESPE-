import { AreaJSON } from '../models/Area';
import { EspacioJSON } from '../models/Espacio';
import { ReservacionJSON } from '../models/Reservacion';
import { UsuarioJSON } from '../models/Usuario';
import { ConfigReservas } from '../models/ConfigReservas';
import { EstadoEspacio, EstadoReserva, Rol } from '../models/enums';

/**
 * DATOS SIMULADOS (seed).
 * Representan lo que devolvería el backend en la primera carga.
 * Coordenadas centradas en la ESPE (campus matriz, Sangolquí). Cámbialas por
 * las de tu campus si lo necesitas.
 *
 * NOTA: Estos arreglos son la "base de datos en memoria" del primer avance.
 * El parkingService opera sobre copias de estos datos.
 */

// Centro del campus: ESPE Sede Latacunga — Campus Belisario Quevedo
// (Santa Rosa, Belisario Quevedo, Latacunga, Cotopaxi). Ajustable.
export const ESPE_CENTRO = {
  latitude: -0.99763,
  longitude: -78.58353,
};

// Reglas de reserva por defecto: 07:00–17:00, de lunes a viernes.
// El administrador puede modificarlas desde la pantalla de Administración.
export const CONFIG_RESERVAS_SEED: ConfigReservas = {
  horaApertura: 7,
  horaCierre: 17,
  dias: [1, 2, 3, 4, 5],
};

export const USUARIOS_SEED: UsuarioJSON[] = [
  {
    id: 'u1',
    nombre: 'Franklin Hallo',
    email: 'fhallo@espe.edu.ec',
    telefono: '0999999999',
    rol: Rol.Usuario,
    password: 'espe123',
  },
  {
    id: 'admin1',
    nombre: 'Administrador ESPE',
    email: 'admin@espe.edu.ec',
    telefono: '0988888888',
    rol: Rol.Administrador,
    password: 'admin123',
  },
];

export const AREAS_SEED: AreaJSON[] = [
  {
    id: 'A',
    nombre: 'Zona A',
    descripcion: 'Frente a bloque administrativo',
    capacidad: 8,
    latitud: -0.99720,
    longitud: -78.58390,
  },
  {
    id: 'B',
    nombre: 'Zona B',
    descripcion: 'Junto a laboratorios',
    capacidad: 6,
    latitud: -0.99800,
    longitud: -78.58300,
  },
  {
    id: 'C',
    nombre: 'Zona C',
    descripcion: 'Cancha cubierta',
    capacidad: 10,
    latitud: -0.99825,
    longitud: -78.58410,
  },
  {
    id: 'D',
    nombre: 'Zona D',
    descripcion: 'Ingreso posterior',
    capacidad: 4,
    latitud: -0.99700,
    longitud: -78.58290,
  },
];

/**
 * Genera los espacios de cada área a partir de su capacidad.
 * id de espacio = `${seccion}_${numero}` (mismo patrón que el repo Flutter).
 * Se asigna un estado inicial variado para que la demo muestre los 3 colores.
 */
function generarEspacios(): EspacioJSON[] {
  const espacios: EspacioJSON[] = [];
  const estadosDemo: EstadoEspacio[] = [
    EstadoEspacio.Disponible,
    EstadoEspacio.Ocupado,
    EstadoEspacio.Reservado,
  ];
  AREAS_SEED.forEach((area) => {
    for (let i = 1; i <= area.capacidad; i++) {
      // patrón pseudo-aleatorio pero estable para el seed
      const estado =
        i % 4 === 0
          ? estadosDemo[1] // ocupado
          : i % 3 === 0
          ? estadosDemo[2] // reservado
          : estadosDemo[0]; // disponible
      espacios.push({
        id: `${area.id}_${i}`,
        numero: String(i),
        seccion: area.id,
        estado,
      });
    }
  });
  return espacios;
}

export const ESPACIOS_SEED: EspacioJSON[] = generarEspacios();

export const RESERVAS_SEED: ReservacionJSON[] = [
  {
    id: 'r1',
    usuarioId: 'u1',
    espacioId: 'A_3',
    seccion: 'A',
    fecha: new Date().toISOString().slice(0, 10),
    horaInicio: '08:00',
    horaFin: '10:00',
    estado: EstadoReserva.Confirmado,
    creadaEn: new Date().toISOString(),
  },
  {
    id: 'r2',
    usuarioId: 'u1',
    espacioId: 'C_6',
    seccion: 'C',
    fecha: new Date().toISOString().slice(0, 10),
    horaInicio: '14:00',
    horaFin: '16:00',
    estado: EstadoReserva.Pendiente,
    creadaEn: new Date().toISOString(),
  },
];
