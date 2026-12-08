import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../components/app-text';
import { Button } from '../../components/button';
import { EstadoMensaje } from '../../components/estado-mensaje';
import { colors } from '../../theme';

export default function ResultadoDonacionScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const transaccionId = typeof id === 'string' && id.length > 0 ? id : null;

  return (
    <SafeAreaView style={styles.pantalla} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.contenido}>
        <EstadoMensaje
          tono="informativo"
          icono="hourglass-outline"
          titulo={transaccionId ? 'Estamos verificando tu pago' : 'No recibimos el resultado'}
          mensaje={
            transaccionId
              ? 'Wompi está confirmando tu donación. Muy pronto podrás ver aquí si fue aprobada.'
              : 'Si completaste el pago, Wompi nos lo confirmará en unos minutos.'
          }
        >
          {transaccionId ? (
            <AppText style={styles.transaccion}>Transacción {transaccionId}</AppText>
          ) : null}
          <Button title="Volver al inicio" onPress={() => router.dismissTo('/')} />
        </EstadoMensaje>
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
    flex: 1,
    justifyContent: 'center',
  },
  transaccion: {
    marginBottom: 16,
    fontSize: 13,
    textAlign: 'center',
    color: colors.textSecondary,
  },
});
