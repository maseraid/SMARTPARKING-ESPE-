import { useMemo } from 'react';
import { useParking } from '../context/ParkingContext';

/**
 * CONTROLLER de configuración de reservas (horario y días hábiles).
 * La pantalla de reservar lo usa para validar; la de administración para editar.
 */
export function useConfiguracionController() {
  const { configReservas, actualizarConfigReservas } = useParking();

  /** Franjas horarias permitidas (una por hora, desde apertura hasta cierre-1). */
  const horas = useMemo(() => {
    const arr: string[] = [];
    for (let h = configReservas.horaApertura; h < configReservas.horaCierre; h++) {
      arr.push(`${String(h).padStart(2, '0')}:00`);
    }
    return arr;
  }, [configReservas]);

  /** ¿La fecha dada (objeto Date local) cae en un día hábil permitido? */
  const esDiaHabil = (fecha: Date): boolean =>
    configReservas.dias.includes(fecha.getDay());

  return {
    config: configReservas,
    horas,
    esDiaHabil,
    actualizarConfig: actualizarConfigReservas,
  };
}
