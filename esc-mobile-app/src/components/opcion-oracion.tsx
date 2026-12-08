import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, fonts, radius } from '../theme';
import { AppText } from './app-text';

export type TonoOpcion = 'amarillo' | 'rojo' | 'azul' | 'tinta';

type Props = {
  titulo: string;
  descripcion: string;
  icono?: ComponentProps<typeof Ionicons>['name'];
  numero?: string;
  tono?: TonoOpcion;
  insignia?: string;
  habilitada?: boolean;
  onPress?: () => void;
};

const FONDOS_ICONO: Record<TonoOpcion, string> = {
  amarillo: colors.accentLight,
  rojo: colors.primarySoft,
  azul: colors.blueLight,
  tinta: colors.surfaceMuted,
};

const COLORES_ICONO: Record<TonoOpcion, string> = {
  amarillo: colors.goldDark,
  rojo: colors.primary,
  azul: colors.blue,
  tinta: colors.text,
};

export function OpcionOracion({
  titulo,
  descripcion,
  icono,
  numero,
  tono = 'tinta',
  insignia,
  habilitada = true,
  onPress,
}: Props) {
  const destacada = Boolean(insignia) && habilitada;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${titulo}. ${descripcion}`}
      accessibilityState={{ disabled: !habilitada }}
      disabled={!habilitada}
      onPress={onPress}
      style={({ pressed }) => [
        styles.opcion,
        destacada && styles.destacada,
        !habilitada && styles.bloqueada,
        pressed && styles.presionada,
      ]}
    >
      {numero ? (
        <View style={[styles.tile, destacada ? styles.numeroActivo : styles.numero]}>
          <AppText style={[styles.numeroTexto, destacada && styles.numeroTextoActivo]}>
            {numero}
          </AppText>
        </View>
      ) : (
        <View style={[styles.tile, { backgroundColor: FONDOS_ICONO[tono] }]}>
          {icono ? <Ionicons name={icono} size={20} color={COLORES_ICONO[tono]} /> : null}
        </View>
      )}
      <View style={styles.textos}>
        <AppText style={styles.titulo} numberOfLines={2}>
          {titulo}
        </AppText>
        <AppText style={styles.descripcion} numberOfLines={2}>
          {descripcion}
        </AppText>
      </View>
      {destacada ? (
        <View style={styles.insignia}>
          <AppText style={styles.insigniaTexto}>{insignia}</AppText>
        </View>
      ) : habilitada ? (
        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
      ) : (
        <Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  opcion: {
    minHeight: 64,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radius.row,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  destacada: {
    borderWidth: 1.5,
    borderColor: colors.blue,
    backgroundColor: colors.blueLight,
  },
  bloqueada: {
    backgroundColor: colors.surfaceMuted,
    borderColor: 'transparent',
    opacity: 0.75,
  },
  presionada: {
    transform: [{ scale: 0.98 }],
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: radius.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numero: {
    backgroundColor: colors.surfaceMuted,
  },
  numeroActivo: {
    backgroundColor: colors.white,
  },
  numeroTexto: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
    color: colors.textSecondary,
  },
  numeroTextoActivo: {
    color: colors.blue,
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
  descripcion: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSecondary,
  },
  insignia: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.badge,
    backgroundColor: colors.blue,
  },
  insigniaTexto: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.3,
    color: colors.white,
  },
});
