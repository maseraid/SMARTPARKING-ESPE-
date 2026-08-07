/**
 * Enumeraciones del dominio.
 * Centralizar los estados evita "strings mágicos" dispersos por el código
 * y deja un único punto de verdad alineado con el backend.
 */

/** Estado físico de un espacio (lo que reportaría el sensor IoT). */
export enum EstadoEspacio {
  Disponible = 'disponible', // libre, se puede reservar/ocupar
  Ocupado = 'ocupado',       // un vehículo está físicamente presente
  Reservado = 'reservado',   // apartado por un usuario, aún sin ocupar
}

/** Estado del ciclo de vida de una reservación. */
export enum EstadoReserva {
  Pendiente = 'pendiente',
  Confirmado = 'confirmado',
  Cancelado = 'cancelado',
  Finalizado = 'finalizado',
}

/** Rol del usuario: define qué pantallas/acciones puede ver. */
export enum Rol {
  Usuario = 'usuario',
  Administrador = 'administrador',
}
