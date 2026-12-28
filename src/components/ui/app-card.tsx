import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { radius, spacing, theme } from '@/src/theme';

type AppCardProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: keyof typeof spacing;
  bordered?: boolean;
};

export function AppCard({
  children,
  style,
  padding = 'lg',
  bordered = true,
}: AppCardProps) {
  return (
    <View style={[styles.card, { padding: spacing[padding] }, bordered && styles.bordered, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: theme.colors.surface, borderRadius: radius.xl },
  bordered: { borderWidth: 1, borderColor: theme.colors.border },
});