import { Area } from '../models/Area';
import { Espacio } from '../models/Espacio';
import { Reservacion } from '../models/Reservacion';
import { Usuario } from '../models/Usuario';
import { ConfigReservas } from '../models/ConfigReservas';
import { EstadoEspacio, Rol } from '../models/enums';
import { API_URL } from '../config/api';

/**
 * ============================================================================
 *  parkingService — CAPA DE ACCESO A DATOS (la "costura" hacia el backend)
 * ============================================================================
 *
 *  Esta implementación consume el BACKEND REAL (Node/Express + Supabase) vía
 *  fetch a una API REST. Los controllers y las vistas NO se enteran: dependen
 *  de esta interfaz, no de su implementación.
 *
 *  - La URL del servidor se configura en `src/config/api.ts`.
 *  - Tras el login se guarda el JWT en memoria y se envía en cada petición
 *    protegida (cabecera Authorization: Bearer <token>).
 *  - Se traduce snake_case (BD) ↔ camelCase (modelos) donde hace falta.
 * ============================================================================
 */

// JWT en memoria: se setea al hacer login y se usa en las peticiones protegidas.
let _token: string | null = null;

/** Cabeceras comunes; agrega el token si hay sesión. */
function headers(): Record<string, string> {
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  if (_token) h['Authorization'] = `Bearer ${_token}`;
  return h;
}

/**
 * Helper genérico de fetch. Lanza Error con el mensaje del backend si la
 * respuesta no es OK. Devuelve el JSON parseado (o undefined si no hay cuerpo).
 */
async function request<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { ...headers(), ...(options.headers ?? {}) },
    });
  } catch {
    throw new Error(
      'No se pudo conectar con el servidor. Verifica que el backend esté ' +
        'corriendo y que la IP en src/config/api.ts sea la correcta.'
    );
  }

  if (res.status === 204) return undefined as T;

  let cuerpo: any = null;
  try {
    cuerpo = await res.json();
  } catch {
    cuerpo = null;
  }

  if (!res.ok) {
    throw new Error(cuerpo?.error ?? `Error del servidor (${res.status}).`);
  }
  return cuerpo as T;
}

/** Deriva la sección (id del área) a partir del id del espacio, ej. "A_3" → "A". */
function seccionDeEspacio(espacioId: string): string {
  const i = espacioId.lastIndexOf('_');
  return i > 0 ? espacioId.slice(0, i) : espacioId;
}

export const parkingService = {
  // ----------------------------- AUTENTICACIÓN ----------------------------
  /**
   * POST /auth/login — el servidor valida el hash y devuelve { token, usuario }.
   * Guardamos el token en memoria. Devuelve el Usuario, o null si las
   * credenciales son incorrectas.
   */
  async login(email: string, password: string): Promise<Usuario | null> {
    let res: Response;
    try {
      res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
    } catch {
      throw new Error(
        'No se pudo conectar con el servidor. Verifica que el backend esté ' +
          'corriendo y que la IP en src/config/api.ts sea la correcta.'
      );
    }

    if (res.status === 401) {
      _token = null;
      return null; // credenciales incorrectas
    }

    const cuerpo = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(cuerpo?.error ?? 'Error al iniciar sesión.');
    }

    _token = cuerpo.token;
    return Usuario.fromJSON(cuerpo.usuario);
  },

  // ------------------------------- USUARIOS -------------------------------
  /**
   * GET /usuarios — solo administradores. Si no hay sesión o el usuario no es
   * admin, el backend responde 401/403; en ese caso devolvemos [] para no
   * romper la carga inicial (los usuarios normales nunca ven esta lista).
   */
  async obtenerUsuarios(): Promise<Usuario[]> {
    if (!_token) return [];
    try {
      const data = await request<any[]>('/usuarios');
      return data.map((u) => Usuario.fromJSON(u));
    } catch {
      return [];
    }
  },

  /** POST /usuarios — la contraseña se hashea en el servidor. */
  async crearUsuario(datos: {
    nombre: string;
    email: string;
    password: string;
    rol: Rol;
    telefono?: string;
  }): Promise<Usuario> {
    const data = await request('/usuarios', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
    return Usuario.fromJSON(data);
  },

  /** PUT /usuarios/:id */
  async actualizarUsuario(
    id: string,
    cambios: { nombre?: string; rol?: Rol; telefono?: string; password?: string }
  ): Promise<void> {
    await request(`/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(cambios),
    });
  },

  /** DELETE /usuarios/:id */
  async eliminarUsuario(id: string): Promise<void> {
    await request(`/usuarios/${id}`, { method: 'DELETE' });
  },

  // -------------------------------- ÁREAS ---------------------------------
  /** GET /areas */
  async obtenerAreas(): Promise<Area[]> {
    const data = await request<any[]>('/areas');
    return data.map((a) => Area.fromJSON(a));
  },

  /** POST /areas — el backend inserta el área y genera sus espacios. */
  async crearArea(area: Area): Promise<Area> {
    const data = await request('/areas', {
      method: 'POST',
      body: JSON.stringify(area.toJSON()),
    });
    return Area.fromJSON(data);
  },

  /** PUT /areas/:id/capacidad — alta/baja de espacios en el servidor. */
  async actualizarCapacidad(areaId: string, nuevaCapacidad: number): Promise<void> {
    await request(`/areas/${areaId}/capacidad`, {
      method: 'PUT',
      body: JSON.stringify({ capacidad: nuevaCapacidad }),
    });
  },

  /** PUT /areas/:id/ubicacion */
  async actualizarUbicacion(
    areaId: string,
    latitud: number,
    longitud: number
  ): Promise<void> {
    await request(`/areas/${areaId}/ubicacion`, {
      method: 'PUT',
      body: JSON.stringify({ latitud, longitud }),
    });
  },

  // ------------------------------- ESPACIOS -------------------------------
  /** GET /espacios — mapeamos area_id (BD) → seccion (modelo). */
  async obtenerEspacios(): Promise<Espacio[]> {
    const data = await request<any[]>('/espacios');
    return data.map((e) =>
      Espacio.fromJSON({
        id: e.id,
        numero: e.numero,
        seccion: e.area_id,
        estado: e.estado,
      })
    );
  },

  /** PUT /espacios/:id/estado (admin o sensor IoT). */
  async actualizarEstadoEspacio(
    espacioId: string,
    estado: EstadoEspacio
  ): Promise<void> {
    await request(`/espacios/${espacioId}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ estado }),
    });
  },

  // ----------------------------- RESERVACIONES ----------------------------
  /** GET /reservaciones?usuarioId= — derivamos seccion desde el espacioId. */
  async obtenerReservasPorUsuario(usuarioId: string): Promise<Reservacion[]> {
    const data = await request<any[]>(
      `/reservaciones?usuarioId=${encodeURIComponent(usuarioId)}`
    );
    return data.map((r) =>
      Reservacion.fromJSON({ ...r, seccion: seccionDeEspacio(r.espacioId) })
    );
  },

  /**
   * POST /reservaciones — el usuarioId lo toma el backend del token.
   * El servidor valida horario/días y marca el espacio como 'reservado'.
   */
  async crearReserva(reserva: Reservacion): Promise<Reservacion> {
    const data = await request('/reservaciones', {
      method: 'POST',
      body: JSON.stringify({
        espacioId: reserva.espacioId,
        fecha: reserva.fecha,
        horaInicio: reserva.horaInicio,
        horaFin: reserva.horaFin,
      }),
    });
    return Reservacion.fromJSON({
      ...data,
      seccion: reserva.seccion || seccionDeEspacio(data.espacioId),
    });
  },

  /** PUT /reservaciones/:id/cancelar — cancela y libera el espacio. */
  async cancelarReserva(reservaId: string): Promise<void> {
    await request(`/reservaciones/${reservaId}/cancelar`, { method: 'PUT' });
  },

  // --------------------------- CONFIG DE RESERVAS -------------------------
  /** GET /config-reservas — mapeamos snake_case → camelCase. */
  async obtenerConfigReservas(): Promise<ConfigReservas> {
    const data = await request('/config-reservas');
    return {
      horaApertura: data.hora_apertura,
      horaCierre: data.hora_cierre,
      dias: data.dias,
    };
  },

  /** PUT /config-reservas (admin) — mapeamos camelCase → snake_case. */
  async actualizarConfigReservas(config: ConfigReservas): Promise<void> {
    await request('/config-reservas', {
      method: 'PUT',
      body: JSON.stringify({
        hora_apertura: config.horaApertura,
        hora_cierre: config.horaCierre,
        dias: config.dias,
      }),
    });
  },
};
