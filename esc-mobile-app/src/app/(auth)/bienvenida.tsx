import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import logoApostolado from '../../../assets/marca/logo-apostolado.png';
import { AppText } from '../../components/app-text';
import { Button } from '../../components/button';
import { Logo } from '../../components/logo';
import { consumirIrAIngreso } from '../../lib/cerrar-sesion';
import { colors, fonts, spacing } from '../../theme';

export default function BienvenidaScreen() {
  const { height } = useWindowDimensions();
  const tamanoLogo = Math.min(232, Math.round(height * 0.27));

  useEffect(() => {
    if (consumirIrAIngreso()) {
      router.push('/ingreso');
    }
  }, []);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.centro}>
        <Logo tamano={tamanoLogo} conNombre />
        <View style={styles.divisor}>
          <View style={styles.linea} />
          <View style={styles.cruz}>
            <View style={styles.cruzVertical} />
            <View style={styles.cruzHorizontal} />
          </View>
          <View style={styles.linea} />
        </View>
      </View>

      <View style={styles.acciones}>
        <Button title="Crear cuenta" onPress={() => router.push('/registro')} />
        <Button
          title="Iniciar sesión"
          variant="secondary"
          onPress={() => router.push('/ingreso')}
        />
      </View>

      <View style={styles.apostolado}>
        <Image
          source={logoApostolado}
          style={styles.apostoladoLogo}
          contentFit="contain"
          accessibilityLabel="Logo del Apostolado Mundial de Reparación"
        />
        <View style={styles.apostoladoTextos}>
          <AppText style={styles.apostoladoPrefijo}>Una obra del</AppText>
          <AppText style={styles.apostoladoNombre}>Apostolado Mundial de Reparación</AppText>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.background,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingTop: spacing.xl,
  },
  divisor: {
    width: 120,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  linea: {
    flex: 1,
    height: 1,
    backgroundColor: colors.gold,
  },
  cruz: {
    width: 12,
    height: 14,
    alignItems: 'center',
  },
  cruzVertical: {
    position: 'absolute',
    width: 2,
    height: 14,
    backgroundColor: colors.gold,
  },
  cruzHorizontal: {
    position: 'absolute',
    top: 4,
    width: 10,
    height: 2,
    backgroundColor: colors.gold,
  },
  acciones: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  apostolado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  apostoladoLogo: {
    width: 56,
    height: 56,
  },
  apostoladoTextos: {
    flexShrink: 1,
  },
  apostoladoPrefijo: {
    fontFamily: fonts.sans,
    fontSize: 12,
    letterSpacing: 0.4,
    color: colors.textSecondary,
  },
  apostoladoNombre: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    lineHeight: 19,
    color: colors.text,
  },
});
