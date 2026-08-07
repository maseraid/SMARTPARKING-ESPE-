import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUsuariosController } from '../controllers/useUsuariosController';
import { Usuario } from '../models/Usuario';
import { Rol } from '../models/enums';
import { Colors } from '../theme/colors';
import { estilosGlobales, Radius, Spacing } from '../theme/estilos';

/**
 * GESTIÓN DE USUARIOS (solo admin).
 * CRUD completo: crear usuarios con rol, listar, cambiar su rol y eliminarlos.
 * Por seguridad, el admin no puede cambiarse el rol ni eliminarse a sí mismo.
 */
export function GestionUsuarios() {
  const {
    usuarios,
    usuarioActual,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario,
  } = useUsuariosController();

  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState<Rol>(Rol.Usuario);
  const [guardando, setGuardando] = useState(false);

  const crear = async () => {
    if (!nombre.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Faltan datos', 'Completa nombre, correo y contraseña.');
      return;
    }
    setGuardando(true);
    try {
      await crearUsuario({
        nombre: nombre.trim(),
        email: email.trim(),
        password,
        rol,
      });
      Alert.alert('Usuario creado', `${nombre.trim()} ya puede iniciar sesión.`);
      setNombre('');
      setEmail('');
      setPassword('');
      setRol(Rol.Usuario);
      setAbierto(false);
    } catch (e: any) {
      Alert.alert('No se pudo crear', e?.message ?? 'Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  const cambiarRol = (u: Usuario) => {
    const nuevo = u.rol === Rol.Administrador ? Rol.Usuario : Rol.Administrador;
    actualizarUsuario(u.id, { rol: nuevo });
  };

  const confirmarEliminar = (u: Usuario) => {
    Alert.alert('Eliminar usuario', `¿Eliminar a ${u.nombre}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => eliminarUsuario(u.id),
      },
    ]);
  };

  return (
    <View style={styles.seccion}>
      <View style={styles.encabezado}>
        <Text style={estilosGlobales.subtitulo}>Gestión de usuarios</Text>
        <Pressable style={styles.btnNuevo} onPress={() => setAbierto(!abierto)}>
          <Ionicons
            name={abierto ? 'close' : 'person-add'}
            size={16}
            color={Colors.textoSobrePrimario}
          />
          <Text style={styles.btnNuevoTexto}>{abierto ? 'Cancelar' : 'Nuevo'}</Text>
        </Pressable>
      </View>

      {abierto ? (
        <View style={styles.form}>
          <TextInput
            style={estilosGlobales.input}
            placeholder="Nombre"
            placeholderTextColor={Colors.textoTenue}
            value={nombre}
            onChangeText={setNombre}
          />
          <TextInput
            style={estilosGlobales.input}
            placeholder="correo@espe.edu.ec"
            placeholderTextColor={Colors.textoTenue}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            style={estilosGlobales.input}
            placeholder="Contraseña"
            placeholderTextColor={Colors.textoTenue}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />
          <View style={styles.rolFila}>
            <Text style={estilosGlobales.textoTenue}>Rol:</Text>
            <Pressable
              onPress={() => setRol(Rol.Usuario)}
              style={[styles.chip, rol === Rol.Usuario && styles.chipActivo]}
            >
              <Text
                style={[
                  styles.chipTexto,
                  rol === Rol.Usuario && styles.chipTextoActivo,
                ]}
              >
                Usuario
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setRol(Rol.Administrador)}
              style={[styles.chip, rol === Rol.Administrador && styles.chipActivo]}
            >
              <Text
                style={[
                  styles.chipTexto,
                  rol === Rol.Administrador && styles.chipTextoActivo,
                ]}
              >
                Admin
              </Text>
            </Pressable>
          </View>
          <Pressable
            style={[
              estilosGlobales.botonPrimario,
              guardando && estilosGlobales.botonDeshabilitado,
            ]}
            disabled={guardando}
            onPress={crear}
          >
            <Text style={estilosGlobales.botonPrimarioTexto}>Crear usuario</Text>
          </Pressable>
        </View>
      ) : null}

      {usuarios.map((u) => {
        const soyYo = u.id === usuarioActual?.id;
        const esAdmin = u.rol === Rol.Administrador;
        return (
          <View key={u.id} style={styles.fila}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nombre}>
                {u.nombre}
                {soyYo ? ' (tú)' : ''}
              </Text>
              <Text style={estilosGlobales.textoTenue}>{u.email}</Text>
            </View>
            <View
              style={[
                styles.rolBadge,
                {
                  backgroundColor:
                    (esAdmin ? Colors.primario : Colors.textoTenue) + '22',
                },
              ]}
            >
              <Text
                style={[
                  styles.rolBadgeTexto,
                  { color: esAdmin ? Colors.primarioOscuro : Colors.textoTenue },
                ]}
              >
                {esAdmin ? 'Admin' : 'Usuario'}
              </Text>
            </View>
            {!soyYo ? (
              <>
                <Pressable
                  onPress={() => cambiarRol(u)}
                  hitSlop={6}
                  style={styles.accion}
                  accessibilityLabel="Cambiar rol"
                >
                  <Ionicons
                    name="swap-horizontal"
                    size={20}
                    color={Colors.primario}
                  />
                </Pressable>
                <Pressable
                  onPress={() => confirmarEliminar(u)}
                  hitSlop={6}
                  style={styles.accion}
                  accessibilityLabel="Eliminar usuario"
                >
                  <Ionicons name="trash" size={20} color={Colors.ocupado} />
                </Pressable>
              </>
            ) : null}
          </View>
        );
      })}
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
    marginBottom: Spacing.sm,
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
  form: {
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borde,
    marginBottom: Spacing.sm,
  },
  rolFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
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
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borde,
  },
  nombre: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.texto,
  },
  rolBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.pill,
  },
  rolBadgeTexto: {
    fontSize: 11,
    fontWeight: '700',
  },
  accion: {
    padding: 4,
  },
});
