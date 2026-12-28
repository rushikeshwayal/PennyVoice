import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AppCard, AppHeader } from '@/src/components/ui';
import { spacing, theme, typography } from '@/src/theme';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <AppHeader title="Settings" subtitle="Make PennyVoice work your way." />
      <AppCard>
        <Text style={styles.rowTitle}>Categories</Text>
        <Text style={styles.rowDescription}>Create and organize the categories you use to track expenses.</Text>
        <Text accessibilityRole="button" onPress={() => router.push('/categories')} style={styles.link}>Manage categories →</Text>
      </AppCard>
      <AppCard>
        <Text style={styles.rowTitle}>Your privacy</Text>
        <Text style={styles.rowDescription}>Your expenses and categories are stored locally on this device. No account or cloud sync is used.</Text>
      </AppCard>
      <Text style={styles.version}>PENNYVOICE · VERSION 1.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, paddingHorizontal: spacing['2xl'], paddingTop: spacing['6xl'], gap: spacing['2xl'] },
  rowTitle: { color: theme.colors.textStrong, fontSize: typography.size.md, fontWeight: typography.weight.semibold, marginBottom: spacing.xs },
  rowDescription: { color: theme.colors.textMuted, fontSize: typography.size.sm, lineHeight: typography.lineHeight.md },
  link: { color: theme.colors.brand, fontSize: typography.size.sm, fontWeight: typography.weight.semibold, marginTop: spacing.lg },
  version: { color: theme.colors.textDisabled, fontSize: typography.size.xs, letterSpacing: typography.letterSpacing.wide, textAlign: 'center', marginTop: 'auto', paddingBottom: spacing['2xl'] },
});
