import { useCallback } from 'react';
import { useParking } from '../context/ParkingContext';
import { Reservacion } from '../models/Reservacion';

/**
 * CONTROLLER de reservaciones.
 * La vista de reserva y la de "mis reservas" hablan solo con este controller.
 */
export function useReservasController() {
  const {
    usuario,
    reservas,
    cargando,
    error,
    crearReserva,
    cancelarReserva,
  } = useParking();

  /** Crea una reserva para el usuario en sesión. */
  const reservar = useCallback(
    async (datos: {
      espacioId: string;
      seccion: string;
      fecha: string;
      horaInicio: string;
      horaFin: string;
    }) => {
      if (!usuario) throw new Error('Debes iniciar sesión para reservar.');
      const reserva = new Reservacion({
        id: '', // lo genera el servicio
        usuarioId: usuario.id,
        espacioId: datos.espacioId,
        seccion: datos.seccion,
        fecha: datos.fecha,
        horaInicio: datos.horaInicio,
        horaFin: datos.horaFin,
      });
      await crearReserva(reserva);
    },
    [usuario, crearReserva]
  );

  // Separar activas e históricas para mostrarlas en secciones distintas.
  const activas = reservas.filter((r) => r.activa);
  const historicas = reservas.filter((r) => !r.activa);

  return {
    reservas,
    activas,
    historicas,
    cargando,
    error,
    reservar,
    cancelarReserva,
  };
}
