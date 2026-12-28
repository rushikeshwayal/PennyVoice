import { StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/src/components/ui';
import { spacing, theme, typography } from '@/src/theme';

export default function InsightsScreen() {
  return (
    <View style={styles.container}>
      <AppHeader title="Insights" subtitle="Understand your spending habits." />
      <View style={styles.emptyState}>
        <Text style={styles.title}>Insights are on their way</Text>
        <Text style={styles.description}>Once you have some transactions, your spending trends will appear here.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, paddingHorizontal: spacing['2xl'], paddingTop: spacing['6xl'] },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingBottom: spacing['6xl'] },
  title: { color: theme.colors.textStrong, fontSize: typography.size.lg, fontWeight: typography.weight.bold },
  description: { color: theme.colors.textMuted, fontSize: typography.size.md, textAlign: 'center', lineHeight: typography.lineHeight.lg },
});
