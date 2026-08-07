import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Espacio } from '../models/Espacio';
import { colorEstado } from '../theme/colors';
import { Colors } from '../theme/colors';
import { Radius } from '../theme/estilos';

/**
 * Celda que representa un espacio individual en la grilla.
 * El color del borde/relleno comunica el estado (sensor). Es presionable para
 * seleccionarlo (al reservar) o para ciclar su estado (en administración).
 */
export function EspacioCelda({
  espacio,
  seleccionado = false,
  onPress,
}: {
  espacio: Espacio;
  seleccionado?: boolean;
  onPress?: (espacio: Espacio) => void;
}) {
  const color = colorEstado(espacio.estado);
  return (
    <Pressable
      onPress={() => onPress?.(espacio)}
      style={({ pressed }) => [
        styles.celda,
        { borderColor: color, backgroundColor: color + '1A' },
        seleccionado && styles.seleccionado,
        pressed && styles.presionado,
      ]}
    >
      <View style={[styles.indicador, { backgroundColor: color }]} />
      <Text style={styles.numero}>{espacio.numero}</Text>
      {seleccionado ? <Text style={styles.check}>✓</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  celda: {
    width: 64,
    height: 64,
    borderRadius: Radius.md,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 6,
  },
  indicador: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  numero: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.texto,
  },
  seleccionado: {
    borderColor: Colors.primarioOscuro,
    backgroundColor: Colors.primarioClaro,
  },
  presionado: {
    opacity: 0.7,
  },
  check: {
    position: 'absolute',
    bottom: 4,
    color: Colors.primarioOscuro,
    fontWeight: '700',
  },
});
