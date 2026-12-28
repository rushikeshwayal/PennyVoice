import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, theme, typography } from '@/src/theme';

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  leadingAccessory?: ReactNode;
  trailingAccessory?: ReactNode;
};

export function AppHeader({
  title,
  subtitle,
  leadingAccessory,
  trailingAccessory,
}: AppHeaderProps) {
  return (
    <View style={styles.container}>
      {leadingAccessory ? <View style={styles.accessory}>{leadingAccessory}</View> : null}
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {trailingAccessory ? <View style={styles.accessory}>{trailingAccessory}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  copy: { flex: 1, gap: spacing.xs },
  title: {
    color: theme.colors.textStrong,
    fontSize: typography.size['2xl'],
    lineHeight: typography.lineHeight['2xl'],
    fontWeight: typography.weight.bold,
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
  },
  accessory: { alignItems: 'center', justifyContent: 'center' },
});