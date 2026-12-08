import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, fonts } from '../theme';
import { AppText } from './app-text';

type Props = {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  description?: string;
  tone?: 'default' | 'danger';
  showChevron?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function MenuRow({
  icon,
  title,
  description,
  tone = 'default',
  showChevron = true,
  disabled = false,
  onPress,
}: Props) {
  const peligro = tone === 'danger';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <View style={styles.icon}>
        <Ionicons name={icon} size={20} color={peligro ? colors.primary : colors.blue} />
      </View>
      <View style={styles.texts}>
        <AppText style={[styles.title, peligro && styles.titleDanger]}>{title}</AppText>
        {description ? <AppText style={styles.description}>{description}</AppText> : null}
      </View>
      {showChevron ? (
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      ) : null}
    </Pressable>
  );
}

export function MenuSeparator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  row: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  pressed: {
    backgroundColor: colors.background,
  },
  disabled: {
    opacity: 0.5,
  },
  icon: {
    width: 24,
    alignItems: 'center',
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.text,
  },
  titleDanger: {
    fontFamily: fonts.sansSemiBold,
    color: colors.primary,
  },
  description: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSecondary,
  },
  separator: {
    height: 1,
    marginLeft: 52,
    backgroundColor: colors.border,
  },
});
