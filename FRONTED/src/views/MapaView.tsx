import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EspeHeader } from '../components/EspeHeader';
import { MapaCampus } from '../components/MapaCampus';
import { AreaCard } from '../components/AreaCard';
import { EspacioCelda } from '../components/EspacioCelda';
import { Leyenda } from '../components/Leyenda';
import { useAreasController } from '../controllers/useAreasController';
import { useEspaciosController } from '../controllers/useEspaciosController';
import { ESPE_CENTRO } from '../data/mockData';
import { Colors } from '../theme/colors';
import { estilosGlobales, Spacing } from '../theme/estilos';

/**
 * VISTA: Mapa / Disponibilidad.
 * Resuelve "ubicación de parqueadero" + "mapa de parqueaderos" + "ver si está
 * disponible o no". Arriba un mapa real con un marcador por zona (color según
 * disponibilidad); al tocar una zona se muestra abajo su grilla de espacios con
 * el estado reportado por los sensores.
 */
export function MapaView() {
  const { resumenes, totales, cargando, error } = useAreasController();
  const { espaciosDeArea } = useEspaciosController();
  const [zonaSel, setZonaSel] = useState<string | null>(null);

  // Región inicial centrada en el campus.
  const region = useMemo(
    () => ({
      latitude: ESPE_CENTRO.latitude,
      longitude: ESPE_CENTRO.longitude,
      latitudeDelta: 0.004,
      longitudeDelta: 0.004,
    }),
    []
  );

  const espaciosZona = zonaSel ? espaciosDeArea(zonaSel) : [];

  if (cargando) {
    return (
      <SafeAreaView style={estilosGlobales.pantalla} edges={['top']}>
        <EspeHeader titulo="Disponibilidad" />
        <View style={styles.centro}>
          <ActivityIndicator size="large" color={Colors.primario} />
          <Text style={estilosGlobales.textoTenue}>Cargando parqueadero…</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilosGlobales.pantalla} edges={['top']}>
      <EspeHeader
        titulo="Disponibilidad"
        subtitulo={`${totales.disponibles} de ${totales.total} espacios libres`}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: Spacing.xl }}>
        {/* Mapa con marcadores por zona */}
        <View style={styles.mapaContenedor}>
          <MapaCampus
            style={styles.mapa}
            region={region}
            resumenes={resumenes}
            onSelectZona={setZonaSel}
          />
        </View>

        <View style={estilosGlobales.contenido}>
          <Leyenda />

          <Text style={[estilosGlobales.subtitulo, styles.tituloSeccion]}>
            Zonas del parqueadero
          </Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}

          {resumenes.map((r) => (
            <AreaCard
              key={r.area.id}
              resumen={r}
              activa={zonaSel === r.area.id}
              onPress={() =>
                setZonaSel(zonaSel === r.area.id ? null : r.area.id)
              }
            />
          ))}

          {/* Grilla de espacios de la zona seleccionada */}
          {zonaSel ? (
            <View style={styles.grillaCard}>
              <Text style={estilosGlobales.subtitulo}>
                Espacios · {resumenes.find((r) => r.area.id === zonaSel)?.area.nombre}
              </Text>
              <Text style={estilosGlobales.textoTenue}>
                El color indica el estado reportado por el sensor.
              </Text>
              <View style={styles.grilla}>
                {espaciosZona.map((e) => (
                  <EspacioCelda key={e.id} espacio={e} />
                ))}
              </View>
            </View>
          ) : (
            <Text style={styles.pista}>
              Toca una zona en el mapa o en la lista para ver sus espacios.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  mapaContenedor: {
    height: 240,
    margin: Spacing.md,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  mapa: {
    flex: 1,
  },
  tituloSeccion: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  grillaCard: {
    marginTop: Spacing.md,
    backgroundColor: Colors.superficie,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.borde,
    padding: Spacing.md,
  },
  grilla: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  pista: {
    textAlign: 'center',
    color: Colors.textoTenue,
    fontSize: 13,
    marginTop: Spacing.md,
  },
  error: {
    color: Colors.ocupado,
    marginBottom: Spacing.sm,
  },
});
