import { StyleSheet, Text, View } from 'react-native';

import { AppHeader, AppCard } from '@/src/components/ui';
import { spacing, theme, typography } from '@/src/theme';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <AppHeader title="Settings" subtitle="Make PennyVoice work your way." />
      <AppCard>
        <Text style={styles.rowTitle}>Your privacy</Text>
        <Text style={styles.rowDescription}>Your data is stored locally on this device in this version.</Text>
      </AppCard>
      <Text style={styles.version}>PENNYVOICE · VERSION 1.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, paddingHorizontal: spacing['2xl'], paddingTop: spacing['6xl'], gap: spacing['2xl'] },
  rowTitle: { color: theme.colors.textStrong, fontSize: typography.size.md, fontWeight: typography.weight.semibold, marginBottom: spacing.xs },
  rowDescription: { color: theme.colors.textMuted, fontSize: typography.size.sm, lineHeight: typography.lineHeight.md },
  version: { color: theme.colors.textDisabled, fontSize: typography.size.xs, letterSpacing: typography.letterSpacing.wide, textAlign: 'center', marginTop: 'auto', paddingBottom: spacing['2xl'] },
});
