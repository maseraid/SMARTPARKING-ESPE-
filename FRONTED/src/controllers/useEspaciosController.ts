import { useCallback } from 'react';
import { useParking } from '../context/ParkingContext';
import { Espacio } from '../models/Espacio';
import { EstadoEspacio } from '../models/enums';

/**
 * CONTROLLER de espacios.
 * Da acceso a los espacios filtrados por área y a las acciones que cambian su
 * estado (usadas por el admin y para simular sensores).
 */
export function useEspaciosController() {
  const { espacios, cargando, error, cambiarEstadoEspacio } = useParking();

  const espaciosDeArea = useCallback(
    (areaId: string): Espacio[] =>
      espacios
        .filter((e) => e.seccion === areaId)
        .sort((a, b) => Number(a.numero) - Number(b.numero)),
    [espacios]
  );

  /**
   * Avanza el estado de un espacio de forma cíclica:
   * disponible -> ocupado -> reservado -> disponible.
   * Cómodo para que el admin pruebe los 3 colores con un solo toque.
   */
  const ciclarEstado = useCallback(
    (espacio: Espacio) => {
      const siguiente: Record<EstadoEspacio, EstadoEspacio> = {
        [EstadoEspacio.Disponible]: EstadoEspacio.Ocupado,
        [EstadoEspacio.Ocupado]: EstadoEspacio.Reservado,
        [EstadoEspacio.Reservado]: EstadoEspacio.Disponible,
      };
      return cambiarEstadoEspacio(espacio.id, siguiente[espacio.estado]);
    },
    [cambiarEstadoEspacio]
  );

  return {
    espacios,
    espaciosDeArea,
    cargando,
    error,
    cambiarEstadoEspacio,
    ciclarEstado,
  };
}
