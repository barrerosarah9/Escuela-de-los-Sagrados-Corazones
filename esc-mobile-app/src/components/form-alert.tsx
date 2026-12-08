import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, fonts } from '../theme';
import { AppText } from './app-text';

type NombreIcono = ComponentProps<typeof Ionicons>['name'];

type Tono = 'error' | 'info' | 'exito';

type Props = {
  message: string;
  icon?: NombreIcono;
  tono?: Tono;
  children?: ReactNode;
};

const FONDOS: Record<Tono, string> = {
  error: colors.primarySoft,
  info: colors.accentLight,
  exito: colors.successSoft,
};

const TEXTOS: Record<Tono, string> = {
  error: colors.primary,
  info: colors.text,
  exito: colors.successText,
};

const ICONOS: Record<Tono, NombreIcono> = {
  error: 'alert-circle-outline',
  info: 'information-circle-outline',
  exito: 'checkmark-circle-outline',
};

export function FormAlert({ message, icon, tono = 'error', children }: Props) {
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.alert, { backgroundColor: FONDOS[tono] }]}
    >
      <View style={styles.messageRow}>
        <Ionicons name={icon ?? ICONOS[tono]} size={18} color={TEXTOS[tono]} />
        <AppText style={[styles.message, { color: TEXTOS[tono] }]}>{message}</AppText>
      </View>
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  alert: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    gap: 8,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  message: {
    flexShrink: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    lineHeight: 19,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    paddingLeft: 28,
  },
});
