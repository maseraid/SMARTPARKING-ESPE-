import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthController } from '../controllers/useAuthController';
import { Colors } from '../theme/colors';
import { Spacing } from '../theme/estilos';

/**
 * Encabezado de marca ESPE.
 * Muestra el título de la pantalla y, opcionalmente, un subtítulo.
 * Si hay un usuario en sesión, muestra a la derecha el botón de cerrar sesión
 * (con confirmación) que vuelve a la pantalla de login.
 */
export function EspeHeader({
  titulo,
  subtitulo,
}: {
  titulo: string;
  subtitulo?: string;
}) {
  const { estaAutenticado, cerrarSesion } = useAuthController();
  const router = useRouter();

  const confirmarCerrarSesion = () => {
    Alert.alert('Cerrar sesión', '¿Seguro que deseas cerrar sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: () => {
          cerrarSesion();
          router.replace('/');
        },
      },
    ]);
  };

  return (
    <View style={styles.contenedor}>
      <View style={styles.fila}>
        <View style={styles.filaIzq}>
          <Ionicons
            name="car-sport"
            size={26}
            color={Colors.textoSobrePrimario}
          />
          <Text style={styles.titulo}>{titulo}</Text>
        </View>

        {estaAutenticado ? (
          <Pressable
            onPress={confirmarCerrarSesion}
            style={styles.botonSalir}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Cerrar sesión"
          >
            <Ionicons
              name="log-out-outline"
              size={22}
              color={Colors.textoSobrePrimario}
            />
          </Pressable>
        ) : null}
      </View>

      {subtitulo ? <Text style={styles.subtitulo}>{subtitulo}</Text> : null}
      <Text style={styles.marca}>Universidad de las Fuerzas Armadas - ESPE</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    backgroundColor: Colors.primario,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filaIzq: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexShrink: 1,
  },
  botonSalir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  titulo: {
    color: Colors.textoSobrePrimario,
    fontSize: 20,
    fontWeight: '700',
  },
  subtitulo: {
    color: Colors.primarioClaro,
    fontSize: 13,
    marginTop: 2,
  },
  marca: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    marginTop: Spacing.sm,
  },
});
