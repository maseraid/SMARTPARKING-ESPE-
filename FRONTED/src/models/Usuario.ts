import { Rol } from './enums';

/**
 * MODELO: Usuario.
 * Refleja el documento 'usuarios' del futuro backend (Firestore).
 */
export interface UsuarioJSON {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  rol: string;
  // Solo para el login simulado de este avance. En el backend real la
  // contraseña NUNCA viaja al cliente: se valida en el servidor (hash).
  password?: string;
}

export class Usuario {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  rol: Rol;

  constructor(params: {
    id: string;
    nombre: string;
    email: string;
    telefono?: string;
    rol?: Rol;
  }) {
    this.id = params.id;
    this.nombre = params.nombre;
    this.email = params.email;
    this.telefono = params.telefono ?? '';
    this.rol = params.rol ?? Rol.Usuario;
  }

  get esAdmin(): boolean {
    return this.rol === Rol.Administrador;
  }

  /** Reconstruye un Usuario desde la respuesta del backend. */
  static fromJSON(json: UsuarioJSON): Usuario {
    return new Usuario({
      id: json.id,
      nombre: json.nombre ?? '',
      email: json.email ?? '',
      telefono: json.telefono ?? '',
      rol: (json.rol as Rol) ?? Rol.Usuario,
    });
  }

  /** Serializa para enviar al backend. */
  toJSON(): UsuarioJSON {
    return {
      id: this.id,
      nombre: this.nombre,
      email: this.email,
      telefono: this.telefono,
      rol: this.rol,
    };
  }
}
