import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ResumenArea } from '../controllers/useAreasController';
import { Colors } from '../theme/colors';
import { Radius, Spacing } from '../theme/estilos';

/**
 * Tarjeta resumen de un área: nombre, descripción y conteo de espacios por
 * estado. Presionable para seleccionar la zona en el mapa.
 */
export function AreaCard({
  resumen,
  activa = false,
  onPress,
}: {
  resumen: ResumenArea;
  activa?: boolean;
  onPress?: () => void;
}) {
  const { area, disponibles, ocupados, reservados, total } = resumen;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        activa && styles.cardActiva,
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={styles.encabezado}>
        <Text style={styles.nombre}>{area.nombre}</Text>
        <View style={styles.disponiblesPill}>
          <Text style={styles.disponiblesTexto}>{disponibles} libres</Text>
        </View>
      </View>
      <Text style={styles.descripcion} numberOfLines={1}>
        {area.descripcion}
      </Text>
      <View style={styles.conteos}>
        <Conteo color={Colors.disponible} valor={disponibles} etiqueta="Libres" />
        <Conteo color={Colors.ocupado} valor={ocupados} etiqueta="Ocupados" />
        <Conteo color={Colors.reservado} valor={reservados} etiqueta="Reserv." />
        <Conteo color={Colors.textoTenue} valor={total} etiqueta="Total" />
      </View>
    </Pressable>
  );
}

function Conteo({
  color,
  valor,
  etiqueta,
}: {
  color: string;
  valor: number;
  etiqueta: string;
}) {
  return (
    <View style={styles.conteo}>
      <Text style={[styles.conteoValor, { color }]}>{valor}</Text>
      <Text style={styles.conteoEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.superficie,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borde,
    marginBottom: Spacing.sm,
  },
  cardActiva: {
    borderColor: Colors.primario,
    borderWidth: 2,
  },
  encabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nombre: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.texto,
  },
  disponiblesPill: {
    backgroundColor: Colors.primarioClaro,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  disponiblesTexto: {
    color: Colors.primarioOscuro,
    fontSize: 12,
    fontWeight: '700',
  },
  descripcion: {
    color: Colors.textoTenue,
    fontSize: 13,
    marginTop: 2,
    marginBottom: Spacing.sm,
  },
  conteos: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  conteo: {
    alignItems: 'center',
    flex: 1,
  },
  conteoValor: {
    fontSize: 18,
    fontWeight: '700',
  },
  conteoEtiqueta: {
    fontSize: 11,
    color: Colors.textoTenue,
  },
});
