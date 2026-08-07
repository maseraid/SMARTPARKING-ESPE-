import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfiguracionController } from '../controllers/useConfiguracionController';
import { DIAS_SEMANA } from '../models/ConfigReservas';
import { Colors } from '../theme/colors';
import { estilosGlobales, Radius, Spacing } from '../theme/estilos';

/**
 * CONFIGURACIÓN DE RESERVAS (solo admin).
 * Permite editar el horario (apertura/cierre) y los días hábiles en que los
 * usuarios pueden reservar. Por defecto 07:00–17:00, lunes a viernes.
 */
export function ConfiguracionReservas() {
  const { config, actualizarConfig } = useConfiguracionController();
  const [apertura, setApertura] = useState(config.horaApertura);
  const [cierre, setCierre] = useState(config.horaCierre);
  const [dias, setDias] = useState<number[]>(config.dias);
  const [guardado, setGuardado] = useState(false);

  // Sincroniza el formulario cuando la config llega/cambia desde el contexto.
  useEffect(() => {
    setApertura(config.horaApertura);
    setCierre(config.horaCierre);
    setDias(config.dias);
  }, [config]);

  const toggleDia = (num: number) => {
    setGuardado(false);
    setDias((prev) =>
      prev.includes(num) ? prev.filter((d) => d !== num) : [...prev, num]
    );
  };

  const cambiarApertura = (delta: number) => {
    const v = apertura + delta;
    if (v >= 0 && v < cierre) {
      setApertura(v);
      setGuardado(false);
    }
  };
  const cambiarCierre = (delta: number) => {
    const v = cierre + delta;
    if (v <= 23 && v > apertura) {
      setCierre(v);
      setGuardado(false);
    }
  };

  const guardar = async () => {
    await actualizarConfig({ horaApertura: apertura, horaCierre: cierre, dias });
    setGuardado(true);
  };

  return (
    <View style={styles.seccion}>
      <Text style={estilosGlobales.subtitulo}>Horario de reservas</Text>
      <Text style={estilosGlobales.textoTenue}>
        Define cuándo los usuarios pueden reservar.
      </Text>

      <View style={styles.fila}>
        <Text style={styles.etiqueta}>Apertura</Text>
        <Stepper
          valor={`${String(apertura).padStart(2, '0')}:00`}
          onMenos={() => cambiarApertura(-1)}
          onMas={() => cambiarApertura(1)}
        />
      </View>
      <View style={styles.fila}>
        <Text style={styles.etiqueta}>Cierre</Text>
        <Stepper
          valor={`${String(cierre).padStart(2, '0')}:00`}
          onMenos={() => cambiarCierre(-1)}
          onMas={() => cambiarCierre(1)}
        />
      </View>

      <Text style={[styles.etiqueta, { marginTop: Spacing.sm }]}>
        Días habilitados
      </Text>
      <View style={styles.dias}>
        {DIAS_SEMANA.map((d) => {
          const on = dias.includes(d.num);
          return (
            <Pressable
              key={d.num}
              onPress={() => toggleDia(d.num)}
              style={[styles.diaChip, on && styles.diaChipOn]}
            >
              <Text style={[styles.diaTexto, on && styles.diaTextoOn]}>
                {d.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        style={[estilosGlobales.botonPrimario, { marginTop: Spacing.md }]}
        onPress={guardar}
      >
        <Text style={estilosGlobales.botonPrimarioTexto}>
          {guardado ? '✓ Horario guardado' : 'Guardar horario'}
        </Text>
      </Pressable>
    </View>
  );
}

function Stepper({
  valor,
  onMenos,
  onMas,
}: {
  valor: string;
  onMenos: () => void;
  onMas: () => void;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable style={styles.stepperBtn} onPress={onMenos}>
        <Ionicons name="remove" size={18} color={Colors.textoSobrePrimario} />
      </Pressable>
      <Text style={styles.stepperValor}>{valor}</Text>
      <Pressable style={styles.stepperBtn} onPress={onMas}>
        <Ionicons name="add" size={18} color={Colors.textoSobrePrimario} />
      </Pressable>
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
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  etiqueta: {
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
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.primario,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValor: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.texto,
    minWidth: 56,
    textAlign: 'center',
  },
  dias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  diaChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.borde,
    backgroundColor: Colors.superficie,
  },
  diaChipOn: {
    backgroundColor: Colors.primario,
    borderColor: Colors.primario,
  },
  diaTexto: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.texto,
  },
  diaTextoOn: {
    color: Colors.textoSobrePrimario,
  },
});
