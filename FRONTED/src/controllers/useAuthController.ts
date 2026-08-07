import { useParking } from '../context/ParkingContext';

/**
 * CONTROLLER de autenticación.
 * Expone a la vista de login exactamente lo que necesita, sin que ésta
 * conozca el contexto ni el servicio.
 */
export function useAuthController() {
  const { usuario, iniciarSesion, cerrarSesion, error } = useParking();

  return {
    usuario,
    esAdmin: usuario?.esAdmin ?? false,
    estaAutenticado: usuario !== null,
    iniciarSesion,
    cerrarSesion,
    error,
  };
}
