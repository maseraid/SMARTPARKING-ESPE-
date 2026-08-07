import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/colors';
import { Spacing } from '../theme/estilos';
import type { MapaCampusProps } from './MapaCampus.types';

/**
 * MAPA — fallback WEB.
 * En la vista previa web mostramos un panel con cada zona como un "pin" tocable,
 * coloreado según disponibilidad. El mapa real (OpenStreetMap + Leaflet) se
 * renderiza en los dispositivos (ver `MapaCampus.tsx`).
 */
export function MapaCampus({ resumenes, onSelectZona, style }: MapaCampusProps) {
  return (
    <View style={[styles.panel, style]}>
      <Text style={styles.titulo}>Mapa del campus</Text>
      <Text style={styles.aviso}>
        Vista previa web · abre la app en el teléfono para el mapa interactivo.
      </Text>
      <View style={styles.pines}>
        {resumenes.map((r) => {
          const libre = r.disponibles > 0;
          return (
            <Pressable
              key={r.area.id}
              onPress={() => onSelectZona(r.area.id)}
              style={[
                styles.pin,
                { borderColor: libre ? Colors.disponible : Colors.ocupado },
              ]}
            >
              <View
                style={[
                  styles.punto,
                  {
                    backgroundColor: libre ? Colors.disponible : Colors.ocupado,
                  },
                ]}
              />
              <Text style={styles.pinNombre}>{r.area.nombre}</Text>
              <Text style={styles.pinDato}>{r.disponibles} libres</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: Colors.primarioClaro,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
  },
  titulo: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primarioOscuro,
  },
  aviso: {
    fontSize: 12,
    color: Colors.primarioOscuro,
    textAlign: 'center',
    marginTop: 2,
    marginBottom: Spacing.sm,
  },
  pines: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  pin: {
    backgroundColor: Colors.superficie,
    borderRadius: 12,
    borderWidth: 2,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
    minWidth: 84,
  },
  punto: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 4,
  },
  pinNombre: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.texto,
  },
  pinDato: {
    fontSize: 11,
    color: Colors.textoTenue,
  },
});
