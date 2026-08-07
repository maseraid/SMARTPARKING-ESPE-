/**
 * MODELO: Area (sección/zona del parqueadero, ej. "A", "B", "C", "D").
 * El administrador configura cuántos espacios tiene cada área y dónde se ubica
 * en el mapa (latitud/longitud). Es la entidad que resuelve el requerimiento
 * "el admin debe configurar cuántos estacionamientos tiene mi área".
 */
export interface AreaJSON {
  id: string;
  nombre: string;
  descripcion: string;
  capacidad: number; // cuántos espacios configurados tiene el área
  latitud: number;
  longitud: number;
}

export class Area {
  id: string;
  nombre: string;
  descripcion: string;
  capacidad: number;
  latitud: number;
  longitud: number;

  constructor(params: {
    id: string;
    nombre: string;
    descripcion?: string;
    capacidad: number;
    latitud: number;
    longitud: number;
  }) {
    this.id = params.id;
    this.nombre = params.nombre;
    this.descripcion = params.descripcion ?? '';
    this.capacidad = params.capacidad;
    this.latitud = params.latitud;
    this.longitud = params.longitud;
  }

  static fromJSON(json: AreaJSON): Area {
    return new Area({
      id: json.id,
      nombre: json.nombre ?? '',
      descripcion: json.descripcion ?? '',
      capacidad: json.capacidad ?? 0,
      latitud: json.latitud ?? 0,
      longitud: json.longitud ?? 0,
    });
  }

  toJSON(): AreaJSON {
    return {
      id: this.id,
      nombre: this.nombre,
      descripcion: this.descripcion,
      capacidad: this.capacidad,
      latitud: this.latitud,
      longitud: this.longitud,
    };
  }
}
