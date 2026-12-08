import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import logoEscuela from '../../assets/marca/logo-escuela.png';
import { colors, fonts } from '../theme';
import { AppText } from './app-text';

const NOMBRE_COMPLETO = 'Escuela de los Sagrados Corazones de Jesús y de María';

type Props = {
  tamano?: number;
  conNombre?: boolean;
};

export function Logo({ tamano = 44, conNombre = false }: Props) {
  const imagen = (
    <Image
      source={logoEscuela}
      style={{ width: tamano, height: tamano }}
      contentFit="contain"
      accessible={!conNombre}
      accessibilityLabel={`Logo de la ${NOMBRE_COMPLETO}`}
    />
  );

  if (!conNombre) return imagen;

  return (
    <View style={styles.conNombre} accessible accessibilityLabel={NOMBRE_COMPLETO}>
      {imagen}
      <View style={styles.textos}>
        <AppText style={styles.nombre}>Escuela de los Sagrados Corazones</AppText>
        <AppText style={styles.subtitulo}>de Jesús y de María</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conNombre: {
    alignItems: 'center',
    gap: 20,
  },
  textos: {
    alignItems: 'center',
    gap: 6,
  },
  nombre: {
    fontFamily: fonts.serif,
    fontSize: 30,
    lineHeight: 35,
    letterSpacing: -0.5,
    textAlign: 'center',
    color: colors.text,
  },
  subtitulo: {
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.textSecondary,
  },
});
