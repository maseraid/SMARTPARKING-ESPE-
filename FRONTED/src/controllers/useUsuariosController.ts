import { useParking } from '../context/ParkingContext';

/**
 * CONTROLLER de usuarios (gestión por el administrador).
 * Expone la lista de usuarios y las acciones de CRUD, además del usuario en
 * sesión (para no permitir que el admin se elimine o se quite el rol a sí mismo).
 */
export function useUsuariosController() {
  const {
    usuarios,
    usuario,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario,
  } = useParking();

  return {
    usuarios,
    usuarioActual: usuario,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario,
  };
}
