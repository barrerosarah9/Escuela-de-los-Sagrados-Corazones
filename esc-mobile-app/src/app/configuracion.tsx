import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../components/app-text';
import { BackHeader } from '../components/back-header';
import { Logo } from '../components/logo';
import { MenuRow, MenuSeparator } from '../components/menu-row';
import { cerrarSesion, confirmarCierreDeSesion } from '../lib/cerrar-sesion';
import { confirmarEliminacionDeCuenta, eliminarCuenta } from '../lib/eliminar-cuenta';
import { colors, fonts, radius } from '../theme';

function proximamente(opcion: string) {
  Alert.alert('Disponible pronto', `${opcion} estará disponible en una próxima versión.`);
}

export default function ConfiguracionScreen() {
  const [cerrando, setCerrando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const ocupado = cerrando || eliminando;

  const salir = () => {
    confirmarCierreDeSesion(async () => {
      setCerrando(true);
      try {
        await cerrarSesion();
      } catch {
        setCerrando(false);
        Alert.alert(
          'No pudimos cerrar sesión',
          'Revisa tu conexión a internet e inténtalo de nuevo.',
        );
      }
    });
  };

  const eliminar = () => {
    confirmarEliminacionDeCuenta(async () => {
      setEliminando(true);
      const resultado = await eliminarCuenta();
      if (!resultado.ok) {
        setEliminando(false);
        Alert.alert(resultado.titulo, resultado.mensaje);
      }
    });
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <BackHeader derecha={<Logo />} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppText style={styles.title} accessibilityRole="header">
          Configuración de la cuenta
        </AppText>

        <View style={styles.section}>
          <AppText variant="eyebrow">Seguridad</AppText>
          <View style={styles.card}>
            <MenuRow
              icon="key-outline"
              title="Cambiar contraseña"
              onPress={() => proximamente('Cambiar contraseña')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="eyebrow">Privacidad</AppText>
          <View style={styles.card}>
            <MenuRow
              icon="eye-outline"
              title="Privacidad del perfil"
              description="Elige si la comunidad ve tu nombre y tu foto"
              onPress={() => proximamente('Privacidad del perfil')}
            />
            <MenuSeparator />
            <MenuRow
              icon="analytics-outline"
              title="Datos de uso"
              description="Ayúdanos a mejorar la app de forma anónima"
              onPress={() => proximamente('Datos de uso')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="eyebrow">Comunicaciones</AppText>
          <View style={styles.card}>
            <MenuRow
              icon="mail-outline"
              title="Correos y notificaciones"
              description="Reflexión semanal y novedades de la comunidad"
              onPress={() => proximamente('Correos y notificaciones')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="eyebrow">Sesión</AppText>
          <View style={styles.card}>
            <MenuRow
              icon="log-out-outline"
              title={cerrando ? 'Cerrando sesión…' : 'Cerrar sesión'}
              tone="danger"
              showChevron={false}
              disabled={ocupado}
              onPress={salir}
            />
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="eyebrow">Zona sensible</AppText>
          <View style={styles.card}>
            <MenuRow
              icon="trash-outline"
              title={eliminando ? 'Eliminando cuenta…' : 'Eliminar cuenta'}
              description="Borra tu cuenta y todos tus datos"
              tone="danger"
              disabled={ocupado}
              onPress={eliminar}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 24,
  },
  title: {
    marginTop: 4,
    fontFamily: fonts.serif,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: colors.text,
  },
  section: {
    gap: 10,
  },
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
});
