import React from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { EspeHeader } from '../components/EspeHeader';
import { useReservasController } from '../controllers/useReservasController';
import { useAuthController } from '../controllers/useAuthController';
import { Reservacion } from '../models/Reservacion';
import { EstadoReserva } from '../models/enums';
import { Colors } from '../theme/colors';
import { estilosGlobales, Radius, Spacing } from '../theme/estilos';

/**
 * VISTA: Mis reservas.
 * Lista las reservas del usuario en sesión, separadas en activas e históricas.
 * Permite cancelar una reserva activa (libera el espacio).
 */
export function MisReservasView() {
  const { activas, historicas, cargando, cancelarReserva } =
    useReservasController();
  const { estaAutenticado } = useAuthController();

  const confirmarCancelar = (r: Reservacion) => {
    Alert.alert(
      'Cancelar reserva',
      `¿Cancelar el espacio ${r.espacioId} del ${r.fecha}?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, cancelar',
          style: 'destructive',
          onPress: () => cancelarReserva(r.id),
        },
      ]
    );
  };

  if (!estaAutenticado) {
    return (
      <SafeAreaView style={estilosGlobales.pantalla} edges={['top']}>
        <EspeHeader titulo="Mis reservas" />
        <Vacio
          icono="log-in-outline"
          texto="Inicia sesión para ver tus reservas."
        />
      </SafeAreaView>
    );
  }

  if (cargando) {
    return (
      <SafeAreaView style={estilosGlobales.pantalla} edges={['top']}>
        <EspeHeader titulo="Mis reservas" />
        <View style={styles.centro}>
          <ActivityIndicator size="large" color={Colors.primario} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilosGlobales.pantalla} edges={['top']}>
      <EspeHeader
        titulo="Mis reservas"
        subtitulo={`${activas.length} activa(s)`}
      />
      <FlatList
        contentContainerStyle={estilosGlobales.contenido}
        data={activas}
        keyExtractor={(r) => r.id}
        ListEmptyComponent={
          <Vacio icono="calendar-outline" texto="No tienes reservas activas." />
        }
        ListHeaderComponent={
          activas.length > 0 ? (
            <Text style={styles.tituloLista}>Activas</Text>
          ) : null
        }
        renderItem={({ item }) => (
          <ReservaCard reserva={item} onCancelar={() => confirmarCancelar(item)} />
        )}
        ListFooterComponent={
          historicas.length > 0 ? (
            <View>
              <Text style={[styles.tituloLista, { marginTop: Spacing.lg }]}>
                Historial
              </Text>
              {historicas.map((r) => (
                <ReservaCard key={r.id} reserva={r} />
              ))}
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

/** Tarjeta de una reservación. */
function ReservaCard({
  reserva,
  onCancelar,
}: {
  reserva: Reservacion;
  onCancelar?: () => void;
}) {
  const colorEstado =
    reserva.estado === EstadoReserva.Confirmado
      ? Colors.disponible
      : reserva.estado === EstadoReserva.Pendiente
      ? Colors.reservado
      : Colors.textoTenue;

  return (
    <View style={styles.card}>
      <View style={styles.cardFila}>
        <View style={styles.iconoEspacio}>
          <Text style={styles.iconoEspacioTexto}>{reserva.seccion}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.espacioTitulo}>
            Espacio {reserva.espacioId.split('_')[1]} · Zona {reserva.seccion}
          </Text>
          <Text style={estilosGlobales.textoTenue}>
            {reserva.fecha} · {reserva.horaInicio}–{reserva.horaFin}
          </Text>
          <View style={[styles.estado, { backgroundColor: colorEstado + '22' }]}>
            <Text style={[styles.estadoTexto, { color: colorEstado }]}>
              {reserva.estado}
            </Text>
          </View>
        </View>
        {onCancelar ? (
          <Pressable onPress={onCancelar} style={styles.cancelar} hitSlop={8}>
            <Ionicons name="close-circle" size={26} color={Colors.ocupado} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/** Estado vacío reutilizable. */
function Vacio({ icono, texto }: { icono: any; texto: string }) {
  return (
    <View style={styles.vacio}>
      <Ionicons name={icono} size={48} color={Colors.primarioClaro} />
      <Text style={styles.vacioTexto}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tituloLista: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primarioOscuro,
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.superficie,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borde,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  cardFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconoEspacio: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.primarioClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconoEspacioTexto: {
    fontWeight: '800',
    color: Colors.primarioOscuro,
    fontSize: 18,
  },
  espacioTitulo: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.texto,
  },
  estado: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    marginTop: 4,
  },
  estadoTexto: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  cancelar: {
    padding: 2,
  },
  vacio: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl * 2,
    gap: Spacing.sm,
  },
  vacioTexto: {
    color: Colors.textoTenue,
    fontSize: 14,
  },
});
