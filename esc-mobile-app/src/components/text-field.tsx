import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ReactNode, type Ref } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import { colors, fonts, radius } from '../theme';
import { AppText } from './app-text';

type Props = TextInputProps & {
  label: string;
  error?: string;
  accessory?: ReactNode;
  ref?: Ref<TextInputInstance>;
};

export function TextField({
  label,
  error,
  accessory,
  ref,
  style,
  onFocus,
  onBlur,
  ...rest
}: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <AppText style={styles.label}>{label}</AppText>
      <View>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.placeholder}
          style={[
            styles.input,
            accessory ? styles.inputWithAccessory : null,
            focused && styles.inputFocused,
            error ? styles.inputError : null,
            style,
          ]}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...rest}
        />
        {accessory ? <View style={styles.accessory}>{accessory}</View> : null}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle-outline" size={14} color={colors.primary} />
          <AppText style={styles.errorText}>{error}</AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.text,
  },
  input: {
    height: 54,
    paddingHorizontal: 16,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    color: colors.text,
    fontFamily: fonts.sans,
    fontSize: 16,
  },
  inputWithAccessory: {
    paddingRight: 52,
  },
  inputFocused: {
    borderColor: colors.blue,
    borderWidth: 1.5,
  },
  inputError: {
    borderColor: colors.primary,
    borderWidth: 1.5,
  },
  accessory: {
    position: 'absolute',
    right: 7,
    top: 7,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  errorText: {
    flexShrink: 1,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.primary,
  },
});
