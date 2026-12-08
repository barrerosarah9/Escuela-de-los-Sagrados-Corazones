import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { type ColorValue, StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';

type Props = {
  name: ComponentProps<typeof Ionicons>['name'];
  color: ColorValue;
  focused: boolean;
};

export function TabIcon({ name, color, focused }: Props) {
  const colorIcono = typeof color === 'string' ? color : colors.tabInactive;

  return (
    <View style={[styles.pill, focused && styles.pillActive]}>
      <Ionicons name={name} size={20} color={colorIcono} />
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    width: 56,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: {
    backgroundColor: colors.primarySoft,
  },
});
