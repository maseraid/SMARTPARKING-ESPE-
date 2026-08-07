import { EstadoEspacio } from './enums';

/**
 * MODELO: Espacio (plaza de estacionamiento individual).
 *
 * En el repo de referencia el espacio solo tenía un booleano `disponible`.
 * Aquí lo ampliamos a un `estado` de 3 valores (disponible/ocupado/reservado)
 * porque el requerimiento pide distinguir, vía sensores, cuál está RESERVADO
 * y cuál está OCUPADO. Mantenemos `disponible` como propiedad derivada para
 * seguir siendo compatibles con el esquema Firestore original.
 */
export interface EspacioJSON {
  id: string;
  numero: string;
  seccion: string; // id/nombre del área a la que pertenece (ej. "A")
  estado: string;
  disponible?: boolean; // compatibilidad con el backend original
}

export class Espacio {
  id: string;
  numero: string;
  seccion: string;
  estado: EstadoEspacio;

  constructor(params: {
    id: string;
    numero: string;
    seccion: string;
    estado?: EstadoEspacio;
  }) {
    this.id = params.id;
    this.numero = params.numero;
    this.seccion = params.seccion;
    this.estado = params.estado ?? EstadoEspacio.Disponible;
  }

  /** Derivado: true solo si el espacio está libre. */
  get disponible(): boolean {
    return this.estado === EstadoEspacio.Disponible;
  }

  static fromJSON(json: EspacioJSON): Espacio {
    // Si el backend solo envía `disponible` (esquema viejo), lo mapeamos a estado.
    let estado: EstadoEspacio;
    if (json.estado) {
      estado = json.estado as EstadoEspacio;
    } else {
      estado = json.disponible === false
        ? EstadoEspacio.Ocupado
        : EstadoEspacio.Disponible;
    }
    return new Espacio({
      id: json.id,
      numero: json.numero ?? '',
      seccion: json.seccion ?? '',
      estado,
    });
  }

  toJSON(): EspacioJSON {
    return {
      id: this.id,
      numero: this.numero,
      seccion: this.seccion,
      estado: this.estado,
      disponible: this.disponible, // se emite para retro-compatibilidad
    };
  }
}
