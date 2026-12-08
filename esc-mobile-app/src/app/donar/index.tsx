import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type ScrollViewInstance,
  type TextInputInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../components/app-text';
import { BackHeader } from '../../components/back-header';
import { Button } from '../../components/button';
import { Logo } from '../../components/logo';
import { SelectorFrecuencia } from '../../components/selector-frecuencia';
import { abrirCheckoutDonacion } from '../../lib/checkout-wompi';
import { FRECUENCIA_POR_DEFECTO, type Frecuencia } from '../../lib/frecuencia-donacion';
import {
  formatearEntrada,
  formatearPesos,
  MENSAJES_ERROR_MONTO,
  MONTOS_SUGERIDOS,
  pesosACentavos,
  textoAMonto,
  validarMonto,
  type ErrorMonto,
} from '../../lib/monto-donacion';
import { colors, fonts, radius } from '../../theme';

export default function DonarScreen() {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const otroRef = useRef<TextInputInstance>(null);
  const tecladoVisible = useRef(false);
  const [sugerido, setSugerido] = useState<number | null>(null);
  const [otro, setOtro] = useState('');
  const [enfocado, setEnfocado] = useState(false);
  const [error, setError] = useState<ErrorMonto | null>(null);
  const [frecuencia, setFrecuencia] = useState<Frecuencia>(FRECUENCIA_POR_DEFECTO);
  const [pagando, setPagando] = useState(false);

  useEffect(() => {
    const mostrar = Keyboard.addListener('keyboardDidShow', () => {
      tecladoVisible.current = true;
      scrollRef.current?.scrollToEnd({ animated: true });
    });
    const ocultar = Keyboard.addListener('keyboardDidHide', () => {
      tecladoVisible.current = false;
    });
    return () => {
      mostrar.remove();
      ocultar.remove();
    };
  }, []);

  const mostrarBoton = () => {
    if (tecladoVisible.current) {
      scrollRef.current?.scrollToEnd({ animated: true });
    }
  };

  const monto = sugerido ?? textoAMonto(otro);
  const otroActivo = sugerido === null && (enfocado || otro !== '');
  const mensual = frecuencia === 'mensual';

  const elegirSugerido = (valor: number) => {
    setSugerido(valor);
    setOtro('');
    setError(null);
    otroRef.current?.blur();
  };

  const cambiarOtro = (texto: string) => {
    setSugerido(null);
    setOtro(formatearEntrada(texto));
    setError(null);
  };

  const salirDeOtro = () => {
    setEnfocado(false);
    if (sugerido === null && otro !== '') {
      setError(validarMonto(textoAMonto(otro)));
    }
  };

  const elegirFrecuencia = (valor: Frecuencia) => {
    setFrecuencia(valor);
    otroRef.current?.blur();
  };

  const donar = async () => {
    const problema = validarMonto(monto);
    if (problema) {
      setError(problema);
      return;
    }
    if (mensual || pagando) return;

    Keyboard.dismiss();
    setPagando(true);
    const resultado = await abrirCheckoutDonacion(pesosACentavos(monto));
    setPagando(false);

    if (resultado.estado === 'terminado') {
      router.replace({
        pathname: '/donar/resultado',
        params: resultado.transaccionId ? { id: resultado.transaccionId } : {},
      });
    } else if (resultado.estado === 'error') {
      Alert.alert(resultado.titulo, resultado.mensaje);
    }
  };

  const tituloBoton = mensual
    ? 'Donación mensual: muy pronto'
    : monto && !error
      ? `Donar ${formatearPesos(monto)}`
      : 'Donar';

  return (
    <SafeAreaView style={styles.pantalla} edges={['top', 'left', 'right', 'bottom']}>
      <BackHeader derecha={<Logo />} />
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          ref={scrollRef}
          onLayout={mostrarBoton}
          contentContainerStyle={styles.contenido}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AppText variant="eyebrow">Tu aporte hace posible nuestra misión</AppText>
          <AppText style={styles.titulo} accessibilityRole="header">
            Gracias por querer apoyar nuestra misión
          </AppText>
          <AppText style={styles.descripcion}>
            Tu generosidad nos ayuda a seguir llevando esperanza y promoviendo la reparación a los
            Sagrados Corazones de Jesús y de María.
          </AppText>

          <AppText style={styles.subtitulo}>Elige el monto de tu donación</AppText>
          <View style={styles.sugeridos} accessibilityRole="radiogroup">
            {MONTOS_SUGERIDOS.map((valor) => {
              const elegido = sugerido === valor;
              return (
                <Pressable
                  key={valor}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: elegido }}
                  accessibilityLabel={`${formatearPesos(valor)} pesos`}
                  onPress={() => elegirSugerido(valor)}
                  style={({ pressed }) => [
                    styles.sugerido,
                    elegido && styles.sugeridoElegido,
                    pressed && styles.presionado,
                  ]}
                >
                  <AppText
                    style={styles.sugeridoTexto}
                    color={elegido ? colors.primary : colors.text}
                  >
                    {formatearPesos(valor)}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.otro}>
            <AppText style={styles.etiquetaOtro}>Otro monto</AppText>
            <Pressable
              onPress={() => otroRef.current?.focus()}
              style={[
                styles.campo,
                otroActivo && styles.campoActivo,
                error && sugerido === null ? styles.campoError : null,
              ]}
            >
              <AppText style={styles.signo}>$</AppText>
              <TextInput
                ref={otroRef}
                value={otro}
                onChangeText={cambiarOtro}
                onFocus={() => {
                  setEnfocado(true);
                  setSugerido(null);
                }}
                onBlur={salirDeOtro}
                keyboardType="number-pad"
                inputMode="numeric"
                maxLength={10}
                placeholder="Ingresa un valor en COP"
                placeholderTextColor={colors.placeholder}
                accessibilityLabel="Otro monto en pesos colombianos"
                style={styles.entrada}
              />
              <AppText style={styles.moneda}>COP</AppText>
            </Pressable>
            {error ? (
              <View style={styles.error} accessibilityLiveRegion="polite">
                <Ionicons name="alert-circle-outline" size={14} color={colors.primary} />
                <AppText style={styles.errorTexto}>{MENSAJES_ERROR_MONTO[error]}</AppText>
              </View>
            ) : null}
          </View>

          <AppText style={styles.subtitulo}>¿Cada cuánto quieres donar?</AppText>
          <SelectorFrecuencia valor={frecuencia} onCambiar={elegirFrecuencia} />

          <Button
            title={tituloBoton}
            onPress={donar}
            disabled={mensual}
            loading={pagando}
            style={styles.boton}
          />
          <View style={styles.nota}>
            <Ionicons
              name={mensual ? 'time-outline' : 'lock-closed-outline'}
              size={14}
              color={colors.textSecondary}
            />
            <AppText style={styles.notaTexto}>
              {mensual
                ? 'Muy pronto podrás programar tu donación mensual desde aquí.'
                : 'Terminarás el pago en la página segura de Wompi y volverás a la app.'}
            </AppText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  contenido: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
  },
  titulo: {
    marginTop: 8,
    marginBottom: 14,
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -1.2,
    color: colors.text,
  },
  descripcion: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  subtitulo: {
    marginTop: 27,
    marginBottom: 14,
    fontFamily: fonts.serif,
    fontSize: 23,
    lineHeight: 26,
    letterSpacing: -0.6,
    color: colors.text,
  },
  sugeridos: {
    flexDirection: 'row',
    gap: 8,
  },
  sugerido: {
    flex: 1,
    height: 52,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sugeridoElegido: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  sugeridoTexto: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
  },
  presionado: {
    transform: [{ scale: 0.98 }],
  },
  otro: {
    marginTop: 14,
    gap: 6,
  },
  etiquetaOtro: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.text,
  },
  campo: {
    height: 54,
    paddingHorizontal: 16,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  campoActivo: {
    borderWidth: 1.5,
    borderColor: colors.blue,
  },
  campoError: {
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  signo: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
    color: colors.primary,
  },
  entrada: {
    flex: 1,
    height: '100%',
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.text,
  },
  moneda: {
    fontFamily: fonts.sansBold,
    fontSize: 12,
    color: colors.textSecondary,
  },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  errorTexto: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.primary,
  },
  boton: {
    marginTop: 28,
  },
  nota: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  notaTexto: {
    flexShrink: 1,
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
    color: colors.textSecondary,
  },
});
