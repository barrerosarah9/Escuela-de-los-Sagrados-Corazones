import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { colors, fonts, radius } from '../theme';
import { AppText } from './app-text';
import { Button } from './button';

type Props = {
  contenidoId: number;
};

export function PdfOracion({ contenidoId }: Props) {
  const leer = () => {
    router.push({ pathname: '/visor-pdf', params: { contenido: String(contenidoId) } });
  };

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <View style={styles.icono}>
          <AppText style={styles.iconoTexto}>PDF</AppText>
        </View>
        <View style={styles.textos}>
          <AppText variant="eyebrow">Guía de oración</AppText>
          <AppText style={styles.titulo}>Haz la oración con nuestro PDF</AppText>
        </View>
      </View>
      <Button
        title="Leer"
        icon={<Ionicons name="book-outline" size={20} color={colors.white} />}
        accessibilityHint="Abre el PDF dentro de la app"
        onPress={leer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    gap: 12,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icono: {
    width: 44,
    height: 44,
    borderRadius: radius.tile,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  iconoTexto: {
    fontFamily: fonts.sansBold,
    fontSize: 12,
    color: colors.primary,
  },
  textos: {
    flex: 1,
    gap: 2,
  },
  titulo: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
});
