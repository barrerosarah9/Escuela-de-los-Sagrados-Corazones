import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';
import { colors, fonts, radius } from '../theme';
import { AppText } from './app-text';

type Props = {
  dias: number;
};

export function RachaOracion({ dias }: Props) {
  const vacia = dias === 0;
  const titulo = vacia
    ? 'Aún no tienes racha'
    : `${dias === 1 ? '1 día' : `${dias} días`} de racha`;
  const ayuda = vacia
    ? 'Abre una oración de Santifica el día para empezar.'
    : 'Cerca de Él, ¡la constancia es una gran virtud!';

  return (
    <View
      style={styles.racha}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${titulo}. ${ayuda}`}
    >
      <View style={styles.icono}>
        <Ionicons name="flame" size={18} color={colors.primary} />
      </View>
      <View style={styles.textos}>
        <AppText style={styles.titulo}>{titulo}</AppText>
        <AppText style={styles.ayuda} numberOfLines={1}>
          {ayuda}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  racha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.row,
    backgroundColor: colors.accentLight,
  },
  icono: {
    width: 36,
    height: 36,
    borderRadius: radius.tile,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  textos: {
    flex: 1,
    gap: 1,
  },
  titulo: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  ayuda: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSecondary,
  },
});
