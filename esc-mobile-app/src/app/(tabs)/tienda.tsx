import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/app-text';
import { DonacionBanner } from '../../components/donacion-banner';
import { colors, fonts } from '../../theme';

export default function TiendaScreen() {
  return (
    <ScrollView
      style={styles.pantalla}
      contentContainerStyle={styles.contenido}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.encabezado}>
        <AppText variant="eyebrow">Juntos hacemos más</AppText>
        <AppText style={styles.titulo} accessibilityRole="header">
          Apoya a la Comunidad
        </AppText>
      </View>
      <DonacionBanner />
      <AppText variant="caption" style={styles.pronto}>
        Muy pronto encontrarás aquí libros y artículos religiosos.
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contenido: {
    paddingBottom: 32,
  },
  encabezado: {
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 22,
  },
  titulo: {
    marginTop: 8,
    fontFamily: fonts.serif,
    fontSize: 42,
    lineHeight: 44,
    letterSpacing: -1.4,
    color: colors.text,
  },
  pronto: {
    marginTop: 22,
    paddingHorizontal: 24,
    textAlign: 'center',
  },
});
