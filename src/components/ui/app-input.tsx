import type { ReactNode } from 'react';
import type { StyleProp, TextInputProps, ViewStyle } from 'react-native';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { radius, spacing, theme, typography } from '@/src/theme';

type AppInputProps = TextInputProps & {
  label?: string;
  helperText?: string;
  error?: string;
  leadingAccessory?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
};

export function AppInput({
  label,
  helperText,
  error,
  leadingAccessory,
  containerStyle,
  style,
  ...inputProps
}: AppInputProps) {
  const hasError = Boolean(error);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputShell, hasError && styles.inputError]}>
        {leadingAccessory}
        <TextInput
          accessibilityLabel={inputProps.accessibilityLabel ?? label}
          placeholderTextColor={theme.colors.textSubtle}
          style={[styles.input, style]}
          {...inputProps}
        />
      </View>
      {hasError || helperText ? (
        <Text style={[styles.helper, hasError && styles.errorText]}>{error ?? helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  label: {
    color: theme.colors.text,
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
    fontWeight: typography.weight.semibold,
  },
  inputShell: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: radius.md,
    backgroundColor: theme.colors.surface,
  },
  inputError: { borderColor: theme.colors.danger },
  input: {
    flex: 1,
    minHeight: 46,
    paddingVertical: spacing.sm,
    color: theme.colors.textStrong,
    fontSize: typography.size.md,
  },
  helper: {
    color: theme.colors.textSubtle,
    fontSize: typography.size.xs,
    lineHeight: typography.lineHeight.xs,
  },
  errorText: { color: theme.colors.danger },
});