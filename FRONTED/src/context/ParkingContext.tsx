import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Area } from '../models/Area';
import { Espacio } from '../models/Espacio';
import { Reservacion } from '../models/Reservacion';
import { Usuario } from '../models/Usuario';
import { ConfigReservas } from '../models/ConfigReservas';
import { EstadoEspacio, Rol } from '../models/enums';
import { parkingService } from '../data/parkingService';

/**
 * ParkingContext — estado global de la app.
 * Mantiene en un solo lugar el usuario en sesión, las áreas, los espacios y
 * las reservas, junto con las acciones que los modifican (delegando siempre
 * en parkingService). Las vistas no llaman al servicio directamente: usan los
 * controllers, que a su vez usan este contexto.
 */

interface ParkingContextType {
  // sesión
  usuario: Usuario | null;
  iniciarSesion: (email: string, password: string) => Promise<boolean>;
  cerrarSesion: () => void;

  // datos
  areas: Area[];
  espacios: Espacio[];
  reservas: Reservacion[];
  usuarios: Usuario[];
  configReservas: ConfigReservas;

  // estado de carga
  cargando: boolean;
  error: string | null;

  // acciones
  refrescar: () => Promise<void>;
  crearArea: (area: Area) => Promise<void>;
  actualizarCapacidad: (areaId: string, cap: number) => Promise<void>;
  actualizarUbicacion: (
    areaId: string,
    latitud: number,
    longitud: number
  ) => Promise<void>;
  actualizarConfigReservas: (config: ConfigReservas) => Promise<void>;
  cambiarEstadoEspacio: (espacioId: string, estado: EstadoEspacio) => Promise<void>;
  crearReserva: (reserva: Reservacion) => Promise<void>;
  cancelarReserva: (reservaId: string) => Promise<void>;

  // gestión de usuarios (admin)
  crearUsuario: (datos: {
    nombre: string;
    email: string;
    password: string;
    rol: Rol;
    telefono?: string;
  }) => Promise<void>;
  actualizarUsuario: (
    id: string,
    cambios: { nombre?: string; rol?: Rol; telefono?: string; password?: string }
  ) => Promise<void>;
  eliminarUsuario: (id: string) => Promise<void>;
}

const ParkingContext = createContext<ParkingContextType | undefined>(undefined);

export function ParkingProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [areas, setAreas] = useState<Area[]>([]);
  const [espacios, setEspacios] = useState<Espacio[]>([]);
  const [reservas, setReservas] = useState<Reservacion[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [configReservas, setConfigReservas] = useState<ConfigReservas>({
    horaApertura: 7,
    horaCierre: 17,
    dias: [1, 2, 3, 4, 5],
  });
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /** Carga áreas, espacios, usuarios y configuración (datos globales). */
  const cargarDatosGlobales = useCallback(async () => {
    const [a, e, us, cfg] = await Promise.all([
      parkingService.obtenerAreas(),
      parkingService.obtenerEspacios(),
      parkingService.obtenerUsuarios(),
      parkingService.obtenerConfigReservas(),
    ]);
    setAreas(a);
    setEspacios(e);
    setUsuarios(us);
    setConfigReservas(cfg);
  }, []);

  /** Carga las reservas del usuario en sesión (si hay). */
  const cargarReservas = useCallback(async (u: Usuario | null) => {
    if (!u) {
      setReservas([]);
      return;
    }
    const r = await parkingService.obtenerReservasPorUsuario(u.id);
    setReservas(r);
  }, []);

  const refrescar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      await cargarDatosGlobales();
      await cargarReservas(usuario);
    } catch (e: any) {
      setError(e?.message ?? 'No se pudieron cargar los datos.');
    } finally {
      setCargando(false);
    }
  }, [cargarDatosGlobales, cargarReservas, usuario]);

  // Carga inicial
  useEffect(() => {
    refrescar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -------------------------------- sesión --------------------------------
  const iniciarSesion = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setError(null);
      try {
        const u = await parkingService.login(email, password);
        if (!u) {
          setError('Correo o contraseña incorrectos.');
          return false;
        }
        setUsuario(u);
        // Recargar datos globales ahora que hay sesión (p. ej. la lista de
        // usuarios del admin, que requiere token en el backend).
        await cargarDatosGlobales();
        await cargarReservas(u);
        return true;
      } catch (e: any) {
        setError(e?.message ?? 'Error al iniciar sesión.');
        return false;
      }
    },
    [cargarDatosGlobales, cargarReservas]
  );

  const cerrarSesion = useCallback(() => {
    setUsuario(null);
    setReservas([]);
  }, []);

  // -------------------------------- acciones ------------------------------
  const crearArea = useCallback(
    async (area: Area) => {
      await parkingService.crearArea(area);
      await cargarDatosGlobales();
    },
    [cargarDatosGlobales]
  );

  const actualizarCapacidad = useCallback(
    async (areaId: string, cap: number) => {
      await parkingService.actualizarCapacidad(areaId, cap);
      await cargarDatosGlobales();
    },
    [cargarDatosGlobales]
  );

  const actualizarUbicacion = useCallback(
    async (areaId: string, latitud: number, longitud: number) => {
      await parkingService.actualizarUbicacion(areaId, latitud, longitud);
      await cargarDatosGlobales();
    },
    [cargarDatosGlobales]
  );

  const actualizarConfigReservas = useCallback(async (config: ConfigReservas) => {
    await parkingService.actualizarConfigReservas(config);
    setConfigReservas(await parkingService.obtenerConfigReservas());
  }, []);

  const cambiarEstadoEspacio = useCallback(
    async (espacioId: string, estado: EstadoEspacio) => {
      await parkingService.actualizarEstadoEspacio(espacioId, estado);
      await cargarDatosGlobales();
    },
    [cargarDatosGlobales]
  );

  const crearReserva = useCallback(
    async (reserva: Reservacion) => {
      await parkingService.crearReserva(reserva);
      await cargarDatosGlobales();
      await cargarReservas(usuario);
    },
    [cargarDatosGlobales, cargarReservas, usuario]
  );

  const cancelarReserva = useCallback(
    async (reservaId: string) => {
      await parkingService.cancelarReserva(reservaId);
      await cargarDatosGlobales();
      await cargarReservas(usuario);
    },
    [cargarDatosGlobales, cargarReservas, usuario]
  );

  // ----------------------------- usuarios (admin) -------------------------
  const crearUsuario = useCallback(
    async (datos: {
      nombre: string;
      email: string;
      password: string;
      rol: Rol;
      telefono?: string;
    }) => {
      await parkingService.crearUsuario(datos);
      setUsuarios(await parkingService.obtenerUsuarios());
    },
    []
  );

  const actualizarUsuario = useCallback(
    async (
      id: string,
      cambios: { nombre?: string; rol?: Rol; telefono?: string; password?: string }
    ) => {
      await parkingService.actualizarUsuario(id, cambios);
      setUsuarios(await parkingService.obtenerUsuarios());
    },
    []
  );

  const eliminarUsuario = useCallback(async (id: string) => {
    await parkingService.eliminarUsuario(id);
    setUsuarios(await parkingService.obtenerUsuarios());
  }, []);

  const value = useMemo<ParkingContextType>(
    () => ({
      usuario,
      iniciarSesion,
      cerrarSesion,
      areas,
      espacios,
      reservas,
      usuarios,
      configReservas,
      cargando,
      error,
      refrescar,
      crearArea,
      actualizarCapacidad,
      actualizarUbicacion,
      actualizarConfigReservas,
      cambiarEstadoEspacio,
      crearReserva,
      cancelarReserva,
      crearUsuario,
      actualizarUsuario,
      eliminarUsuario,
    }),
    [
      usuario,
      iniciarSesion,
      cerrarSesion,
      areas,
      espacios,
      reservas,
      usuarios,
      configReservas,
      cargando,
      error,
      refrescar,
      crearArea,
      actualizarCapacidad,
      actualizarUbicacion,
      actualizarConfigReservas,
      cambiarEstadoEspacio,
      crearReserva,
      cancelarReserva,
      crearUsuario,
      actualizarUsuario,
      eliminarUsuario,
    ]
  );

  return (
    <ParkingContext.Provider value={value}>{children}</ParkingContext.Provider>
  );
}

/** Hook interno para acceder al contexto con verificación. */
export function useParking(): ParkingContextType {
  const ctx = useContext(ParkingContext);
  if (!ctx) {
    throw new Error('useParking debe usarse dentro de <ParkingProvider>.');
  }
  return ctx;
}
