import { StyleSheet } from 'react-native';
import { Colors } from './colors';

/** Escala de espaciado consistente (múltiplos de 4). */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

/** Radios de borde. */
export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

/** Estilos reutilizables a lo largo de la app. */
export const estilosGlobales = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: Colors.fondo,
  },
  contenido: {
    padding: Spacing.md,
  },
  tarjeta: {
    backgroundColor: Colors.superficie,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borde,
    // sombra suave (iOS + Android)
    shadowColor: Colors.sombra,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  titulo: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.texto,
  },
  subtitulo: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.texto,
  },
  textoTenue: {
    fontSize: 13,
    color: Colors.textoTenue,
  },
  botonPrimario: {
    backgroundColor: Colors.primario,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonPrimarioTexto: {
    color: Colors.textoSobrePrimario,
    fontSize: 16,
    fontWeight: '700',
  },
  botonDeshabilitado: {
    opacity: 0.5,
  },
  input: {
    backgroundColor: Colors.superficie,
    borderWidth: 1,
    borderColor: Colors.borde,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 15,
    color: Colors.texto,
  },
});
