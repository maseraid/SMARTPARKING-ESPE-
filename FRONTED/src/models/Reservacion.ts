import { EstadoReserva } from './enums';

/**
 * MODELO: Reservacion.
 * Vincula un usuario con un espacio en un rango de fecha/hora.
 * En Firestore los campos usuario/espacio son DocumentReference; aquí usamos
 * los IDs (usuarioId, espacioId) que es lo natural sobre una API REST y se
 * traduce sin fricción a referencias cuando se conecte Firestore.
 */
export interface ReservacionJSON {
  id: string;
  usuarioId: string;
  espacioId: string;
  seccion: string;
  fecha: string;       // ISO "YYYY-MM-DD"
  horaInicio: string;  // "HH:mm"
  horaFin: string;     // "HH:mm"
  estado: string;
  creadaEn: string;    // ISO datetime
}

export class Reservacion {
  id: string;
  usuarioId: string;
  espacioId: string;
  seccion: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: EstadoReserva;
  creadaEn: string;

  constructor(params: {
    id: string;
    usuarioId: string;
    espacioId: string;
    seccion: string;
    fecha: string;
    horaInicio: string;
    horaFin: string;
    estado?: EstadoReserva;
    creadaEn?: string;
  }) {
    this.id = params.id;
    this.usuarioId = params.usuarioId;
    this.espacioId = params.espacioId;
    this.seccion = params.seccion;
    this.fecha = params.fecha;
    this.horaInicio = params.horaInicio;
    this.horaFin = params.horaFin;
    this.estado = params.estado ?? EstadoReserva.Pendiente;
    this.creadaEn = params.creadaEn ?? new Date().toISOString();
  }

  /** ¿Esta reserva sigue vigente (no cancelada ni finalizada)? */
  get activa(): boolean {
    return (
      this.estado === EstadoReserva.Pendiente ||
      this.estado === EstadoReserva.Confirmado
    );
  }

  static fromJSON(json: ReservacionJSON): Reservacion {
    return new Reservacion({
      id: json.id,
      usuarioId: json.usuarioId,
      espacioId: json.espacioId,
      seccion: json.seccion ?? '',
      fecha: json.fecha,
      horaInicio: json.horaInicio ?? '',
      horaFin: json.horaFin ?? '',
      estado: (json.estado as EstadoReserva) ?? EstadoReserva.Pendiente,
      creadaEn: json.creadaEn ?? new Date().toISOString(),
    });
  }

  toJSON(): ReservacionJSON {
    return {
      id: this.id,
      usuarioId: this.usuarioId,
      espacioId: this.espacioId,
      seccion: this.seccion,
      fecha: this.fecha,
      horaInicio: this.horaInicio,
      horaFin: this.horaFin,
      estado: this.estado,
      creadaEn: this.creadaEn,
    };
  }
}
