import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAreasController } from '../controllers/useAreasController';
import { MapaSelector } from './MapaSelector';
import { Area } from '../models/Area';
import { ESPE_CENTRO } from '../data/mockData';
import { Colors } from '../theme/colors';
import { estilosGlobales, Radius, Spacing } from '../theme/estilos';

/**
 * UBICACIÓN DE ZONAS (solo admin).
 * El administrador marca en el mapa dónde está cada parqueadero (editar zonas
 * existentes) y puede crear zonas nuevas eligiendo su ubicación tocando el mapa.
 */
export function UbicacionZonas() {
  const { resumenes, actualizarUbicacion, crearArea } = useAreasController();

  const [editId, setEditId] = useState<string | null>(null);
  const [creando, setCreando] = useState(false);
  const [nombre, setNombre] = useState('');
  const [capacidad, setCapacidad] = useState('4');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [guardando, setGuardando] = useState(false);

  const abierto = editId !== null || creando;

  const abrirEditar = (areaId: string, nom: string, lat: number, lng: number) => {
    setCreando(false);
    setEditId(areaId);
    setNombre(nom);
    setCoords({ lat, lng });
  };

  const abrirCrear = () => {
    setEditId(null);
    setCreando(true);
    setNombre('');
    setCapacidad('4');
    setCoords({ lat: ESPE_CENTRO.latitude, lng: ESPE_CENTRO.longitude });
  };

  const cerrar = () => {
    setEditId(null);
    setCreando(false);
    setCoords(null);
  };

  const guardar = async () => {
    if (!coords) return;
    setGuardando(true);
    try {
      if (creando) {
        if (!nombre.trim()) {
          Alert.alert('Falta el nombre', 'Escribe un nombre para la zona.');
          setGuardando(false);
          return;
        }
        const cap = parseInt(capacidad, 10);
        await crearArea(
          new Area({
            id: `z${Date.now()}`,
            nombre: nombre.trim(),
            descripcion: 'Zona creada por el administrador',
            capacidad: isNaN(cap) || cap < 0 ? 0 : cap,
            latitud: coords.lat,
            longitud: coords.lng,
          })
        );
      } else if (editId) {
        await actualizarUbicacion(editId, coords.lat, coords.lng);
      }
      cerrar();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={styles.seccion}>
      <View style={styles.encabezado}>
        <Text style={estilosGlobales.subtitulo}>Ubicación de zonas</Text>
        <Pressable style={styles.btnNuevo} onPress={abrirCrear}>
          <Ionicons name="add" size={16} color={Colors.textoSobrePrimario} />
          <Text style={styles.btnNuevoTexto}>Nueva zona</Text>
        </Pressable>
      </View>
      <Text style={estilosGlobales.textoTenue}>
        Toca "Ubicar" y marca en el mapa dónde está cada parqueadero.
      </Text>

      {resumenes.map((r) => (
        <View key={r.area.id} style={styles.fila}>
          <View style={{ flex: 1 }}>
            <Text style={styles.nombre}>{r.area.nombre}</Text>
            <Text style={estilosGlobales.textoTenue}>
              {r.area.latitud.toFixed(5)}, {r.area.longitud.toFixed(5)}
            </Text>
          </View>
          <Pressable
            style={styles.btnUbicar}
            onPress={() =>
              abrirEditar(r.area.id, r.area.nombre, r.area.latitud, r.area.longitud)
            }
          >
            <Ionicons name="location" size={16} color={Colors.primario} />
            <Text style={styles.btnUbicarTexto}>Ubicar</Text>
          </Pressable>
        </View>
      ))}

      <Modal visible={abierto} animationType="slide" onRequestClose={cerrar}>
        <SafeAreaView style={styles.modal} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitulo}>
              {creando ? 'Nueva zona' : `Ubicar ${nombre}`}
            </Text>
            <Pressable onPress={cerrar} hitSlop={8}>
              <Ionicons name="close" size={26} color={Colors.texto} />
            </Pressable>
          </View>

          {creando ? (
            <View style={styles.form}>
              <TextInput
                style={estilosGlobales.input}
                placeholder="Nombre (ej. Zona E)"
                placeholderTextColor={Colors.textoTenue}
                value={nombre}
                onChangeText={setNombre}
              />
              <TextInput
                style={estilosGlobales.input}
                placeholder="Capacidad"
                placeholderTextColor={Colors.textoTenue}
                keyboardType="number-pad"
                value={capacidad}
                onChangeText={setCapacidad}
              />
            </View>
          ) : null}

          {coords ? (
            <MapaSelector
              style={styles.mapa}
              lat={coords.lat}
              lng={coords.lng}
              onPick={(lat, lng) => setCoords({ lat, lng })}
            />
          ) : null}

          <Text style={styles.coords}>
            📍 {coords?.lat.toFixed(5)}, {coords?.lng.toFixed(5)}
          </Text>

          <Pressable
            style={[
              estilosGlobales.botonPrimario,
              styles.btnGuardar,
              guardando && estilosGlobales.botonDeshabilitado,
            ]}
            disabled={guardando}
            onPress={guardar}
          >
            <Text style={estilosGlobales.botonPrimarioTexto}>
              {creando ? 'Crear zona' : 'Guardar ubicación'}
            </Text>
          </Pressable>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  seccion: {
    backgroundColor: Colors.superficie,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borde,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  encabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  btnNuevo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primario,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
  },
  btnNuevoTexto: {
    color: Colors.textoSobrePrimario,
    fontWeight: '700',
    fontSize: 13,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borde,
    marginTop: Spacing.sm,
  },
  nombre: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.texto,
  },
  btnUbicar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.primario,
    borderRadius: Radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  btnUbicarTexto: {
    color: Colors.primario,
    fontWeight: '700',
    fontSize: 13,
  },
  modal: {
    flex: 1,
    backgroundColor: Colors.fondo,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.texto,
  },
  form: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  mapa: {
    flex: 1,
    marginHorizontal: Spacing.md,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  coords: {
    textAlign: 'center',
    color: Colors.textoTenue,
    fontSize: 13,
    paddingVertical: Spacing.sm,
  },
  btnGuardar: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
});
