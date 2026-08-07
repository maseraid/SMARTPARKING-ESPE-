import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EspeHeader } from '../components/EspeHeader';
import { EspacioCelda } from '../components/EspacioCelda';
import { useAreasController } from '../controllers/useAreasController';
import { useEspaciosController } from '../controllers/useEspaciosController';
import { useReservasController } from '../controllers/useReservasController';
import { useAuthController } from '../controllers/useAuthController';
import { useConfiguracionController } from '../controllers/useConfiguracionController';
import { Espacio } from '../models/Espacio';
import { EstadoEspacio } from '../models/enums';
import { DIAS_SEMANA } from '../models/ConfigReservas';
import { Colors } from '../theme/colors';
import { estilosGlobales, Radius, Spacing } from '../theme/estilos';

/**
 * VISTA: Reservar.
 * Flujo: elegir zona → elegir un espacio DISPONIBLE → elegir fecha y franja →
 * confirmar. Al confirmar, el controller crea la reserva y el espacio pasa a
 * 'reservado'.
 */
export function ReservarView() {
  const { resumenes } = useAreasController();
  const { espaciosDeArea } = useEspaciosController();
  const { reservar } = useReservasController();
  const { estaAutenticado } = useAuthController();
  const { config, horas, esDiaHabil } = useConfiguracionController();

  const [zona, setZona] = useState<string | null>(null);
  const [espacioSel, setEspacioSel] = useState<Espacio | null>(null);
  const [dia, setDia] = useState<'hoy' | 'manana'>('hoy');
  const [horaInicio, setHoraInicio] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const espacios = zona ? espaciosDeArea(zona) : [];

  // Fecha seleccionada como objeto Date local (para validar el día correcto).
  const fechaObj = useMemo(() => {
    const d = new Date();
    if (dia === 'manana') d.setDate(d.getDate() + 1);
    return d;
  }, [dia]);

  // Fecha en formato YYYY-MM-DD usando la fecha LOCAL (no UTC).
  const fechaISO = useMemo(() => {
    const y = fechaObj.getFullYear();
    const m = String(fechaObj.getMonth() + 1).padStart(2, '0');
    const d = String(fechaObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, [fechaObj]);

  // ¿El día elegido es hábil según la configuración del admin?
  const diaHabil = esDiaHabil(fechaObj);

  // Texto del horario permitido (ej. "07:00 a 17:00").
  const ventana = `${String(config.horaApertura).padStart(2, '0')}:00 a ${String(
    config.horaCierre
  ).padStart(2, '0')}:00`;

  // Texto de los días hábiles permitidos (ej. "Lun, Mar, Mié, Jue, Vie").
  const diasTexto = DIAS_SEMANA.filter((d) => config.dias.includes(d.num))
    .map((d) => d.label)
    .join(', ');

  const horaFin = useMemo(() => {
    if (!horaInicio) return null;
    const [h, m] = horaInicio.split(':').map(Number);
    const fin = (h + 1).toString().padStart(2, '0');
    return `${fin}:${m.toString().padStart(2, '0')}`;
  }, [horaInicio]);

  const puedeReservar =
    estaAutenticado && espacioSel && horaInicio && diaHabil && !enviando;

  const confirmar = async () => {
    if (!espacioSel || !horaInicio || !horaFin || !zona || !diaHabil) return;
    setEnviando(true);
    try {
      await reservar({
        espacioId: espacioSel.id,
        seccion: zona,
        fecha: fechaISO,
        horaInicio,
        horaFin,
      });
      Alert.alert(
        'Reserva creada',
        `Espacio ${espacioSel.numero} (Zona ${zona}) para el ${fechaISO} de ${horaInicio} a ${horaFin}.`
      );
      // limpiar selección
      setEspacioSel(null);
      setHoraInicio(null);
    } catch (e: any) {
      Alert.alert('No se pudo reservar', e?.message ?? 'Intenta nuevamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView style={estilosGlobales.pantalla} edges={['top']}>
      <EspeHeader titulo="Reservar espacio" />
      <ScrollView contentContainerStyle={estilosGlobales.contenido}>
        {/* Paso 1: zona */}
        <Text style={styles.paso}>1 · Elige una zona</Text>
        <View style={styles.chips}>
          {resumenes.map((r) => (
            <Pressable
              key={r.area.id}
              onPress={() => {
                setZona(r.area.id);
                setEspacioSel(null);
              }}
              style={[styles.chip, zona === r.area.id && styles.chipActivo]}
            >
              <Text
                style={[
                  styles.chipTexto,
                  zona === r.area.id && styles.chipTextoActivo,
                ]}
              >
                {r.area.nombre} ({r.disponibles})
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Paso 2: espacio */}
        {zona ? (
          <>
            <Text style={styles.paso}>2 · Elige un espacio disponible</Text>
            <View style={styles.grilla}>
              {espacios.map((e) => {
                const disponible = e.estado === EstadoEspacio.Disponible;
                return (
                  <View key={e.id} style={!disponible && styles.bloqueado}>
                    <EspacioCelda
                      espacio={e}
                      seleccionado={espacioSel?.id === e.id}
                      onPress={
                        disponible ? (esp) => setEspacioSel(esp) : undefined
                      }
                    />
                  </View>
                );
              })}
            </View>
          </>
        ) : null}

        {/* Paso 3: fecha y hora */}
        {espacioSel ? (
          <>
            <Text style={styles.paso}>3 · Fecha y hora</Text>
            <View style={styles.chips}>
              <Pressable
                onPress={() => setDia('hoy')}
                style={[styles.chip, dia === 'hoy' && styles.chipActivo]}
              >
                <Text style={[styles.chipTexto, dia === 'hoy' && styles.chipTextoActivo]}>
                  Hoy
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setDia('manana')}
                style={[styles.chip, dia === 'manana' && styles.chipActivo]}
              >
                <Text
                  style={[styles.chipTexto, dia === 'manana' && styles.chipTextoActivo]}
                >
                  Mañana
                </Text>
              </Pressable>
            </View>

            <Text style={estilosGlobales.textoTenue}>
              Horario permitido: {ventana} · {diasTexto}
            </Text>

            {diaHabil ? (
              <>
                <View style={styles.chips}>
                  {horas.map((h) => (
                    <Pressable
                      key={h}
                      onPress={() => setHoraInicio(h)}
                      style={[styles.chip, horaInicio === h && styles.chipActivo]}
                    >
                      <Text
                        style={[
                          styles.chipTexto,
                          horaInicio === h && styles.chipTextoActivo,
                        ]}
                      >
                        {h}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                {horaInicio ? (
                  <Text style={estilosGlobales.textoTenue}>
                    Franja seleccionada: {horaInicio} – {horaFin}
                  </Text>
                ) : null}
              </>
            ) : (
              <Text style={styles.avisoDia}>
                ⛔ Ese día no está habilitado. Solo se puede reservar: {diasTexto}.
              </Text>
            )}
          </>
        ) : null}

        {/* Resumen + confirmar */}
        {espacioSel ? (
          <View style={styles.resumen}>
            <Text style={estilosGlobales.subtitulo}>Resumen</Text>
            <Text style={styles.resumenLinea}>Zona: {zona}</Text>
            <Text style={styles.resumenLinea}>Espacio: {espacioSel.numero}</Text>
            <Text style={styles.resumenLinea}>Fecha: {fechaISO}</Text>
            <Text style={styles.resumenLinea}>
              Hora: {horaInicio ?? '—'} {horaFin ? `– ${horaFin}` : ''}
            </Text>
          </View>
        ) : null}

        <Pressable
          style={[
            estilosGlobales.botonPrimario,
            styles.boton,
            !puedeReservar && estilosGlobales.botonDeshabilitado,
          ]}
          disabled={!puedeReservar}
          onPress={confirmar}
        >
          {enviando ? (
            <ActivityIndicator color={Colors.textoSobrePrimario} />
          ) : (
            <Text style={estilosGlobales.botonPrimarioTexto}>Confirmar reserva</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  paso: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primarioOscuro,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.borde,
    backgroundColor: Colors.superficie,
  },
  chipActivo: {
    backgroundColor: Colors.primario,
    borderColor: Colors.primario,
  },
  chipTexto: {
    color: Colors.texto,
    fontWeight: '600',
    fontSize: 13,
  },
  chipTextoActivo: {
    color: Colors.textoSobrePrimario,
  },
  grilla: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  bloqueado: {
    opacity: 0.45,
  },
  resumen: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.superficie,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borde,
    padding: Spacing.md,
  },
  resumenLinea: {
    fontSize: 14,
    color: Colors.texto,
    marginTop: 2,
  },
  boton: {
    marginTop: Spacing.lg,
  },
  avisoDia: {
    marginTop: Spacing.sm,
    color: Colors.ocupado,
    fontSize: 13,
    fontWeight: '600',
  },
});
