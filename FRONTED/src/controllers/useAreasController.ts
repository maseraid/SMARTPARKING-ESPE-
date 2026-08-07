import { useMemo } from 'react';
import { useParking } from '../context/ParkingContext';
import { Area } from '../models/Area';
import { EstadoEspacio } from '../models/enums';

/** Resumen de ocupación de un área, calculado a partir de sus espacios. */
export interface ResumenArea {
  area: Area;
  total: number;
  disponibles: number;
  ocupados: number;
  reservados: number;
}

/**
 * CONTROLLER de áreas.
 * Combina áreas + espacios para entregar a las vistas resúmenes ya calculados
 * (disponibles/ocupados/reservados por zona) y las acciones de administración.
 */
export function useAreasController() {
  const {
    areas,
    espacios,
    cargando,
    error,
    crearArea,
    actualizarCapacidad,
    actualizarUbicacion,
  } = useParking();

  const resumenes: ResumenArea[] = useMemo(() => {
    return areas.map((area) => {
      const propios = espacios.filter((e) => e.seccion === area.id);
      return {
        area,
        total: propios.length,
        disponibles: propios.filter((e) => e.estado === EstadoEspacio.Disponible)
          .length,
        ocupados: propios.filter((e) => e.estado === EstadoEspacio.Ocupado)
          .length,
        reservados: propios.filter((e) => e.estado === EstadoEspacio.Reservado)
          .length,
      };
    });
  }, [areas, espacios]);

  /** Totales globales del parqueadero (útil para encabezados). */
  const totales = useMemo(() => {
    return resumenes.reduce(
      (acc, r) => ({
        total: acc.total + r.total,
        disponibles: acc.disponibles + r.disponibles,
        ocupados: acc.ocupados + r.ocupados,
        reservados: acc.reservados + r.reservados,
      }),
      { total: 0, disponibles: 0, ocupados: 0, reservados: 0 }
    );
  }, [resumenes]);

  return {
    areas,
    resumenes,
    totales,
    cargando,
    error,
    crearArea,
    actualizarCapacidad,
    actualizarUbicacion,
  };
}
