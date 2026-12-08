import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { AppText } from './app-text';
import { Logo } from './logo';

type Props = {
  titulo: string;
  marca?: boolean;
};

export function EncabezadoPestana({ titulo, marca = false }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.encabezado, { paddingTop: insets.top + 18 }]}>
      {marca ? (
        <View
          style={styles.marca}
          accessible
          accessibilityRole="header"
          accessibilityLabel={titulo}
        >
          <Logo />
          <View>
            <AppText style={styles.marcaTexto}>Escuela de los</AppText>
            <AppText style={styles.marcaTexto}>Sagrados Corazones</AppText>
          </View>
        </View>
      ) : (
        <>
          <AppText style={styles.titulo} accessibilityRole="header">
            {titulo}
          </AppText>
          <Logo />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 10,
    backgroundColor: colors.background,
  },
  titulo: {
    fontFamily: fonts.serif,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: colors.text,
  },
  marca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  marcaTexto: {
    fontFamily: fonts.serif,
    fontSize: 19,
    lineHeight: 23,
    color: colors.text,
  },
});
