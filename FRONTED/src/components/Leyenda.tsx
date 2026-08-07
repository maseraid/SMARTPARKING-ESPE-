import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/colors';
import { Spacing } from '../theme/estilos';

/** Leyenda del "semáforo" de espacios: explica qué significa cada color. */
export function Leyenda() {
  const items = [
    { color: Colors.disponible, etiqueta: 'Disponible' },
    { color: Colors.ocupado, etiqueta: 'Ocupado' },
    { color: Colors.reservado, etiqueta: 'Reservado' },
  ];
  return (
    <View style={styles.contenedor}>
      {items.map((it) => (
        <View key={it.etiqueta} style={styles.item}>
          <View style={[styles.punto, { backgroundColor: it.color }]} />
          <Text style={styles.etiqueta}>{it.etiqueta}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.sm,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  punto: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  etiqueta: {
    fontSize: 13,
    color: Colors.texto,
  },
});
