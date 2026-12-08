import { Redirect, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../components/app-text';
import { BackHeader } from '../../components/back-header';
import { formatearPesos, textoAMonto, validarMonto } from '../../lib/monto-donacion';
import { colors, fonts, radius } from '../../theme';

export default function PagoDonacionScreen() {
  const { monto } = useLocalSearchParams<{ monto?: string }>();
  const pesos = textoAMonto(monto ?? '');

  if (validarMonto(pesos)) {
    return <Redirect href="/donar" />;
  }

  return (
    <SafeAreaView style={styles.pantalla} edges={['top', 'left', 'right', 'bottom']}>
      <BackHeader />
      <View style={styles.contenido}>
        <AppText variant="eyebrow">Tu donación</AppText>
        <AppText style={styles.monto} accessibilityRole="header">
          {formatearPesos(pesos)} <AppText style={styles.moneda}>COP</AppText>
        </AppText>
        <View style={styles.aviso}>
          <AppText color={colors.textSecondary}>
            Muy pronto podrás elegir aquí si tu donación es única o mensual y el medio de pago.
          </AppText>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contenido: {
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 10,
  },
  monto: {
    fontFamily: fonts.serif,
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -1.4,
    color: colors.text,
  },
  moneda: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
    color: colors.textSecondary,
  },
  aviso: {
    marginTop: 8,
    padding: 16,
    borderRadius: radius.input,
    backgroundColor: colors.skyLight,
  },
});
