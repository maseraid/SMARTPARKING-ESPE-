import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthController } from '../controllers/useAuthController';
import { Colors } from '../theme/colors';
import { estilosGlobales, Spacing } from '../theme/estilos';

/**
 * VISTA: Login (simulado).
 * En este avance no valida contraseña; basta el email de un usuario sembrado.
 * Usuarios de prueba:
 *   · fhallo@espe.edu.ec  (rol Usuario)
 *   · admin@espe.edu.ec   (rol Administrador → ve la pestaña Admin)
 */
export function LoginView() {
  const router = useRouter();
  const { iniciarSesion, error } = useAuthController();
  const [email, setEmail] = useState('fhallo@espe.edu.ec');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);

  const ingresar = async () => {
    setCargando(true);
    const ok = await iniciarSesion(email.trim(), password);
    setCargando(false);
    if (ok) router.replace('/(tabs)/mapa');
  };

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.hero}>
        <Ionicons name="car-sport" size={56} color={Colors.textoSobrePrimario} />
        <Text style={styles.heroTitulo}>ESPE Smart Parking</Text>
        <Text style={styles.heroSub}>Encuentra y reserva tu espacio</Text>
      </View>

      <View style={styles.formulario}>
        <Text style={estilosGlobales.subtitulo}>Iniciar sesión</Text>

        <Text style={styles.etiqueta}>Correo institucional</Text>
        <TextInput
          style={estilosGlobales.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="usuario@espe.edu.ec"
          placeholderTextColor={Colors.textoTenue}
        />

        <Text style={styles.etiqueta}>Contraseña</Text>
        <TextInput
          style={estilosGlobales.input}
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          secureTextEntry
          placeholder="••••••••"
          placeholderTextColor={Colors.textoTenue}
          onSubmitEditing={ingresar}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={[estilosGlobales.botonPrimario, styles.boton]}
          onPress={ingresar}
          disabled={cargando}
        >
          {cargando ? (
            <ActivityIndicator color={Colors.textoSobrePrimario} />
          ) : (
            <Text style={estilosGlobales.botonPrimarioTexto}>Ingresar</Text>
          )}
        </Pressable>

        <View style={styles.ayuda}>
          <Text style={estilosGlobales.textoTenue}>Cuentas de prueba:</Text>
          <Text style={styles.ayudaItem}>· fhallo@espe.edu.ec · espe123 (usuario)</Text>
          <Text style={styles.ayudaItem}>· admin@espe.edu.ec · admin123 (administrador)</Text>
        </View>
      </View>

      <Text style={styles.pie}>Universidad de las Fuerzas Armadas - ESPE</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: Colors.fondo,
  },
  hero: {
    backgroundColor: Colors.primario,
    paddingTop: 72,
    paddingBottom: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroTitulo: {
    color: Colors.textoSobrePrimario,
    fontSize: 26,
    fontWeight: '800',
    marginTop: Spacing.sm,
  },
  heroSub: {
    color: Colors.primarioClaro,
    fontSize: 14,
    marginTop: 4,
  },
  formulario: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  etiqueta: {
    fontSize: 13,
    color: Colors.textoTenue,
    marginTop: Spacing.sm,
  },
  boton: {
    marginTop: Spacing.md,
  },
  error: {
    color: Colors.ocupado,
    fontSize: 13,
    marginTop: Spacing.xs,
  },
  ayuda: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.superficie,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  ayudaItem: {
    fontSize: 12,
    color: Colors.textoTenue,
    marginTop: 2,
  },
  pie: {
    textAlign: 'center',
    color: Colors.textoTenue,
    fontSize: 12,
    marginTop: 'auto',
    marginBottom: Spacing.lg,
  },
});
