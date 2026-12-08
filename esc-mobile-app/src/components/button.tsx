import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, fonts, radius } from '../theme';

type Variant = 'primary' | 'secondary' | 'accent' | 'social' | 'danger';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  title: string;
  variant?: Variant;
  icon?: ReactNode;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const textColor: Record<Variant, string> = {
  primary: colors.white,
  secondary: colors.blue,
  accent: colors.text,
  social: colors.text,
  danger: colors.primary,
};

export function Button({
  title,
  variant = 'primary',
  icon,
  loading = false,
  disabled,
  style,
  ...rest
}: Props) {
  const isDisabled = Boolean(disabled || loading);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        pressed && styles.pressed,
        pressed && pressedStyles[variant],
        isDisabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={textColor[variant]} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={[labelStyles[variant], { color: textColor[variant] }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    paddingHorizontal: 20,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.5,
  },
});

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.blue,
  },
  accent: {
    alignSelf: 'flex-start',
    minHeight: 46,
    paddingHorizontal: 20,
    borderRadius: radius.input,
    backgroundColor: colors.accent,
  },
  social: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  danger: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
});

const pressedStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primaryDark,
  },
  secondary: {
    backgroundColor: colors.blueLight,
  },
  accent: {
    opacity: 0.85,
  },
  social: {
    backgroundColor: colors.background,
  },
  danger: {
    backgroundColor: colors.primarySoft,
  },
});

const labelStyles = StyleSheet.create({
  primary: { fontFamily: fonts.sansSemiBold, fontSize: 17 },
  secondary: { fontFamily: fonts.sansSemiBold, fontSize: 17 },
  accent: { fontFamily: fonts.sansSemiBold, fontSize: 15 },
  social: { fontFamily: fonts.sansMedium, fontSize: 16 },
  danger: { fontFamily: fonts.sansSemiBold, fontSize: 16 },
});
