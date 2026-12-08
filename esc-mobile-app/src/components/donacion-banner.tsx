import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { colors, fonts } from '../theme';
import { AppText } from './app-text';
import { Button } from './button';

export function DonacionBanner() {
  return (
    <View style={styles.banner}>
      <View style={styles.rayos} pointerEvents="none" />
      <AppText variant="eyebrow" color={colors.accent}>
        Donación voluntaria
      </AppText>
      <AppText style={styles.titulo}>Ayúdanos a seguir llevando esperanza</AppText>
      <AppText style={styles.texto}>
        Cada aporte sostiene nuestros encuentros y proyectos comunitarios.
      </AppText>
      <Button
        title="Dona aquí"
        variant="accent"
        accessibilityHint="Abre la pantalla para elegir el monto de tu donación"
        onPress={() => router.push('/donar')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: 14,
    padding: 25,
    borderRadius: 28,
    backgroundColor: colors.primary,
    overflow: 'hidden',
  },
  rayos: {
    position: 'absolute',
    width: 190,
    height: 190,
    right: -65,
    top: -70,
    borderRadius: 95,
    borderWidth: 1,
    borderColor: 'rgba(224, 188, 88, 0.3)',
    boxShadow:
      '0px 0px 0px 24px rgba(224, 188, 88, 0.05), 0px 0px 0px 48px rgba(224, 188, 88, 0.04)',
  },
  titulo: {
    marginTop: 9,
    marginBottom: 9,
    maxWidth: 260,
    fontFamily: fonts.serif,
    fontSize: 31,
    lineHeight: 32,
    letterSpacing: -1,
    color: colors.white,
  },
  texto: {
    marginBottom: 18,
    maxWidth: 290,
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(255, 255, 255, 0.78)',
  },
});
