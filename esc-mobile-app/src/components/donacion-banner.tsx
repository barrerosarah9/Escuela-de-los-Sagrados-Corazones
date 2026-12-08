import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { colors, fonts, radius } from '../theme';
import { AppText } from './app-text';
import { Button } from './button';

export function DonacionBanner() {
  return (
    <View style={styles.banner}>
      <View style={styles.rayos} />
      <AppText variant="eyebrow" color={colors.white}>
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
    marginHorizontal: 20,
    padding: 24,
    borderRadius: radius.card,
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
    borderColor: 'rgba(233, 196, 106, 0.3)',
    boxShadow:
      '0px 0px 0px 24px rgba(233, 196, 106, 0.06), 0px 0px 0px 48px rgba(233, 196, 106, 0.04)',
    pointerEvents: 'none',
  },
  titulo: {
    marginTop: 9,
    marginBottom: 9,
    maxWidth: 260,
    fontFamily: fonts.serif,
    fontSize: 31,
    lineHeight: 33,
    letterSpacing: -1,
    color: colors.white,
  },
  texto: {
    marginBottom: 18,
    maxWidth: 290,
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textOnDark,
  },
});
