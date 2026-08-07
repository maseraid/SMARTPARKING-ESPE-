import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { EspeHeader } from '../components/EspeHeader';
import { EspacioCelda } from '../components/EspacioCelda';
import { Leyenda } from '../components/Leyenda';
import { GestionUsuarios } from '../components/GestionUsuarios';
import { ConfiguracionReservas } from '../components/ConfiguracionReservas';
import { UbicacionZonas } from '../components/UbicacionZonas';
import { useAreasController } from '../controllers/useAreasController';
import { useEspaciosController } from '../controllers/useEspaciosController';
import { useAuthController } from '../controllers/useAuthController';
import { Colors } from '../theme/colors';
import { estilosGlobales, Radius, Spacing } from '../theme/estilos';

/**
 * VISTA: Administración.
 * Dos funciones clave del requerimiento:
 *  1) Configurar cuántos estacionamientos tiene cada área (capacidad).
 *  2) Cambiar el estado de cada espacio tocándolo (simula la lectura de
 *     sensores: disponible -> ocupado -> reservado -> disponible).
 * Solo visible para usuarios con rol Administrador.
 */
export function AdminView() {
  const { resumenes, actualizarCapacidad } = useAreasController();
  const { espaciosDeArea, ciclarEstado } = useEspaciosController();
  const { esAdmin } = useAuthController();
  const [zonaAbierta, setZonaAbierta] = useState<string | null>(null);

  if (!esAdmin) {
    return (
      <SafeAreaView style={estilosGlobales.pantalla} edges={['top']}>
        <EspeHeader titulo="Administración" />
        <View style={styles.bloqueo}>
          <Ionicons name="lock-closed" size={48} color={Colors.primarioClaro} />
          <Text style={styles.bloqueoTitulo}>Acceso restringido</Text>
          <Text style={estilosGlobales.textoTenue}>
            Inicia sesión como administrador (admin@espe.edu.ec) para configurar
            el parqueadero.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const cambiarCapacidad = async (areaId: string, actual: number, delta: number) => {
    const nueva = actual + delta;
    if (nueva < 0) return;
    try {
      await actualizarCapacidad(areaId, nueva);
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo actualizar la capacidad.');
    }
  };

  return (
    <SafeAreaView style={estilosGlobales.pantalla} edges={['top']}>
      <EspeHeader
        titulo="Administración"
        subtitulo="Configura zonas y estados"
      />
      <ScrollView contentContainerStyle={estilosGlobales.contenido}>
        {/* Gestión de usuarios (crear, listar, cambiar rol, eliminar) */}
        <GestionUsuarios />

        {/* Horario y días en que se puede reservar */}
        <ConfiguracionReservas />

        {/* Ubicar zonas en el mapa y crear nuevas */}
        <UbicacionZonas />

        <View style={styles.aviso}>
          <Ionicons name="information-circle" size={18} color={Colors.primarioOscuro} />
          <Text style={styles.avisoTexto}>
            Ajusta la capacidad de cada zona y toca un espacio para cambiar su
            estado (simulación de sensores).
          </Text>
        </View>

        <Leyenda />

        {resumenes.map((r) => {
          const abierta = zonaAbierta === r.area.id;
          const espacios = espaciosDeArea(r.area.id);
          return (
            <View key={r.area.id} style={styles.card}>
              {/* Encabezado de zona */}
              <View style={styles.cardEncabezado}>
                <View>
                  <Text style={styles.zonaNombre}>{r.area.nombre}</Text>
                  <Text style={estilosGlobales.textoTenue}>{r.area.descripcion}</Text>
                </View>
                <Pressable
                  onPress={() => setZonaAbierta(abierta ? null : r.area.id)}
                  hitSlop={8}
                >
                  <Ionicons
                    name={abierta ? 'chevron-up' : 'chevron-down'}
                    size={24}
                    color={Colors.textoTenue}
                  />
                </Pressable>
              </View>

              {/* Control de capacidad */}
              <View style={styles.capacidad}>
                <Text style={styles.capacidadEtiqueta}>Capacidad</Text>
                <View style={styles.stepper}>
                  <Pressable
                    style={styles.stepperBtn}
                    onPress={() => cambiarCapacidad(r.area.id, r.total, -1)}
                  >
                    <Ionicons name="remove" size={20} color={Colors.textoSobrePrimario} />
                  </Pressable>
                  <Text style={styles.stepperValor}>{r.total}</Text>
                  <Pressable
                    style={styles.stepperBtn}
                    onPress={() => cambiarCapacidad(r.area.id, r.total, +1)}
                  >
                    <Ionicons name="add" size={20} color={Colors.textoSobrePrimario} />
                  </Pressable>
                </View>
              </View>

              {/* Mini-resumen */}
              <Text style={styles.miniResumen}>
                {r.disponibles} libres · {r.ocupados} ocupados · {r.reservados} reservados
              </Text>

              {/* Grilla editable de espacios */}
              {abierta ? (
                <View style={styles.grilla}>
                  {espacios.map((e) => (
                    <EspacioCelda
                      key={e.id}
                      espacio={e}
                      onPress={(esp) => ciclarEstado(esp)}
                    />
                  ))}
                  {espacios.length === 0 ? (
                    <Text style={estilosGlobales.textoTenue}>
                      Esta zona no tiene espacios. Aumenta la capacidad.
                    </Text>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bloqueo: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  bloqueoTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.texto,
  },
  aviso: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: Colors.primarioClaro + '55',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  avisoTexto: {
    flex: 1,
    fontSize: 13,
    color: Colors.primarioOscuro,
  },
  card: {
    backgroundColor: Colors.superficie,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borde,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  cardEncabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  zonaNombre: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.texto,
  },
  capacidad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  capacidadEtiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.texto,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primario,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValor: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.texto,
    minWidth: 32,
    textAlign: 'center',
  },
  miniResumen: {
    fontSize: 12,
    color: Colors.textoTenue,
    marginTop: Spacing.sm,
  },
  grilla: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.borde,
    paddingTop: Spacing.md,
  },
});
