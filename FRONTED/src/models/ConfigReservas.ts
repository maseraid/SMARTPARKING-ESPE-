/**
 * MODELO: ConfigReservas — reglas de cuándo se puede reservar.
 * El administrador las edita; el usuario solo puede reservar dentro de ellas.
 *
 * `dias` usa la convención de JavaScript `Date.getDay()`:
 *   0 = Domingo, 1 = Lunes, 2 = Martes, … 6 = Sábado.
 * Por defecto: 07:00–17:00, de lunes a viernes ([1,2,3,4,5]).
 */
export interface ConfigReservas {
  horaApertura: number; // hora de inicio más temprana (0-23), ej. 7
  horaCierre: number;   // hora de cierre (0-23); la última franja inicia a horaCierre-1
  dias: number[];       // días hábiles permitidos (0=Dom … 6=Sáb)
}

/** Etiquetas cortas de los 7 días en el orden Lun→Dom (con su número getDay). */
export const DIAS_SEMANA: { num: number; label: string }[] = [
  { num: 1, label: 'Lun' },
  { num: 2, label: 'Mar' },
  { num: 3, label: 'Mié' },
  { num: 4, label: 'Jue' },
  { num: 5, label: 'Vie' },
  { num: 6, label: 'Sáb' },
  { num: 0, label: 'Dom' },
];
