import { EstadoEspacio } from '../models/enums';

/**
 * Paleta de la app — identidad ESPE (verde institucional).
 * Un único punto de verdad para los colores: si cambia la marca, se cambia aquí.
 */
export const Colors = {
  // Verdes de marca
  primario: '#2E7D32',
  primarioOscuro: '#1B5E20',
  primarioClaro: '#A5D6A7',
  acento: '#66BB6A',

  // Estados de los espacios (semáforo del parqueadero)
  disponible: '#2E7D32', // verde
  ocupado: '#C62828', // rojo
  reservado: '#F9A825', // ámbar

  // Neutros
  fondo: '#F4F7F4',
  superficie: '#FFFFFF',
  borde: '#E2E8E2',
  texto: '#1A201A',
  textoTenue: '#5F6B5F',
  textoSobrePrimario: '#FFFFFF',

  sombra: '#000000',
};

/** Devuelve el color que representa cada estado de espacio. */
export function colorEstado(estado: EstadoEspacio): string {
  switch (estado) {
    case EstadoEspacio.Disponible:
      return Colors.disponible;
    case EstadoEspacio.Ocupado:
      return Colors.ocupado;
    case EstadoEspacio.Reservado:
      return Colors.reservado;
    default:
      return Colors.textoTenue;
  }
}

/** Etiqueta legible para cada estado. */
export function etiquetaEstado(estado: EstadoEspacio): string {
  switch (estado) {
    case EstadoEspacio.Disponible:
      return 'Disponible';
    case EstadoEspacio.Ocupado:
      return 'Ocupado';
    case EstadoEspacio.Reservado:
      return 'Reservado';
    default:
      return '—';
  }
}
