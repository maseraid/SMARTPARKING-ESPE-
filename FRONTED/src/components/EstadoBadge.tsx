import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EstadoEspacio } from '../models/enums';
import { colorEstado, etiquetaEstado } from '../theme/colors';
import { Radius } from '../theme/estilos';

/** Etiqueta de color que representa el estado de un espacio. */
export function EstadoBadge({ estado }: { estado: EstadoEspacio }) {
  const color = colorEstado(estado);
  return (
    <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color }]}>
      <View style={[styles.punto, { backgroundColor: color }]} />
      <Text style={[styles.texto, { color }]}>{etiquetaEstado(estado)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  punto: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  texto: {
    fontSize: 12,
    fontWeight: '600',
  },
});
