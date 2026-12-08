import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../components/app-text';
import { BackHeader } from '../../components/back-header';
import { Logo } from '../../components/logo';
import { esFrecuencia, TITULOS_FRECUENCIA } from '../../lib/frecuencia-donacion';
import { formatearPesos, textoAMonto, validarMonto } from '../../lib/monto-donacion';
import { colors, fonts, radius } from '../../theme';

export default function PagoDonacionScreen() {
  const { monto, frecuencia } = useLocalSearchParams<{ monto?: string; frecuencia?: string }>();
  const pesos = textoAMonto(monto ?? '');

  if (validarMonto(pesos) || !esFrecuencia(frecuencia)) {
    return <Redirect href="/donar" />;
  }

  const mensual = frecuencia === 'mensual';

  return (
    <SafeAreaView style={styles.pantalla} edges={['top', 'left', 'right', 'bottom']}>
      <BackHeader derecha={<Logo />} />
      <View style={styles.contenido}>
        <AppText variant="eyebrow">Tu donación</AppText>
        <AppText style={styles.monto} accessibilityRole="header">
          {formatearPesos(pesos)}{' '}
          <AppText style={styles.moneda}>{mensual ? 'COP al mes' : 'COP'}</AppText>
        </AppText>
        <View style={styles.etiqueta}>
          <Ionicons
            name={mensual ? 'repeat-outline' : 'heart-outline'}
            size={14}
            color={colors.primary}
          />
          <AppText style={styles.etiquetaTexto} color={colors.primary}>
            {TITULOS_FRECUENCIA[frecuencia]}
          </AppText>
        </View>
        <View style={styles.aviso}>
          <AppText color={colors.text} style={styles.avisoTexto}>
            {mensual
              ? 'Esta donación mensual se suma a las que ya tengas activas; no reemplaza ninguna. Muy pronto podrás elegir aquí tarjeta, Nequi o DaviPlata.'
              : 'Muy pronto podrás elegir aquí el medio de pago: PSE, Nequi, DaviPlata o tarjeta.'}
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
    paddingHorizontal: 20,
    paddingTop: 8,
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
    letterSpacing: 0,
    color: colors.textSecondary,
  },
  etiqueta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  etiquetaTexto: {
    fontFamily: fonts.sansBold,
    fontSize: 12,
  },
  aviso: {
    marginTop: 8,
    padding: 16,
    borderRadius: radius.row,
    backgroundColor: colors.blueLight,
  },
  avisoTexto: {
    fontSize: 14,
    lineHeight: 20,
  },
});
