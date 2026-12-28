import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader } from '@/src/components/ui';
import { radius, spacing, theme, typography } from '@/src/theme';

export function DashboardScreen() {
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      style={styles.screen}
    >
      <AppHeader
        title="Good to see you"
        subtitle="Here’s your money snapshot."
        trailingAccessory={
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>P</Text>
          </View>
        }
      />

      <AppCard padding="2xl" style={styles.balanceCard}>
        <Text style={styles.cardEyebrow}>YOUR BALANCE</Text>
        <Text style={styles.balanceValue}>—</Text>
        <Text style={styles.balanceHint}>Your balance will appear after you add transactions.</Text>
        <View style={styles.balanceDivider} />
        <View style={styles.balanceFooter}>
          <View style={styles.balanceMetric}>
            <Text style={styles.metricLabel}>INCOME</Text>
            <Text style={styles.metricValue}>—</Text>
          </View>
          <View style={styles.metricSeparator} />
          <View style={styles.balanceMetric}>
            <Text style={styles.metricLabel}>EXPENSES</Text>
            <Text style={styles.metricValue}>—</Text>
          </View>
        </View>
      </AppCard>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Spending overview</Text>
        <Text style={styles.sectionMeta}>THIS MONTH</Text>
      </View>
      <AppCard style={styles.overviewCard}>
        <View style={styles.overviewEmptyIcon}>
          <Text style={styles.overviewEmptyIconText}>↗</Text>
        </View>
        <Text style={styles.emptyTitle}>Your insights start here</Text>
        <Text style={styles.emptyDescription}>
          Add a few expenses and we’ll show where your money goes.
        </Text>
      </AppCard>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Recent transactions</Text>
        <Text style={styles.sectionMeta}>LATEST</Text>
      </View>
      <AppCard style={styles.transactionsCard}>
        <Text style={styles.emptyTitle}>Nothing to show yet</Text>
        <Text style={styles.emptyDescription}>
          Your transactions will appear here once you record your first expense.
        </Text>
      </AppCard>

      <AppButton onPress={() => {}} fullWidth size="large">
        Add your first expense
      </AppButton>
      <Text style={styles.footerNote}>PRIVATE BY DESIGN · YOUR DATA STAYS ON THIS DEVICE</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: {
    paddingHorizontal: spacing['2xl'],
    paddingTop: spacing['6xl'],
    paddingBottom: spacing['3xl'],
    gap: spacing['2xl'],
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  avatarText: {
    color: theme.colors.brand,
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
  },
  balanceCard: { backgroundColor: theme.colors.brand, gap: spacing.md },
  cardEyebrow: {
    color: '#D2E4D8',
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.letterSpacing.wide,
  },
  balanceValue: {
    color: theme.colors.surface,
    fontSize: typography.size.display,
    lineHeight: typography.lineHeight.display,
    fontWeight: typography.weight.bold,
  },
  balanceHint: {
    color: '#D2E4D8',
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
  },
  balanceDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: spacing.sm },
  balanceFooter: { flexDirection: 'row', alignItems: 'center', gap: spacing['2xl'] },
  balanceMetric: { flex: 1, gap: spacing.xs },
  metricLabel: {
    color: '#D2E4D8',
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    letterSpacing: typography.letterSpacing.wide,
  },
  metricValue: { color: theme.colors.surface, fontSize: typography.size.lg, fontWeight: typography.weight.semibold },
  metricSeparator: { width: 1, height: 34, backgroundColor: 'rgba(255,255,255,0.2)' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: theme.colors.textStrong, fontSize: typography.size.lg, fontWeight: typography.weight.bold },
  sectionMeta: {
    color: theme.colors.textSubtle,
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    letterSpacing: typography.letterSpacing.wide,
  },
  overviewCard: { alignItems: 'center', paddingVertical: spacing['3xl'], gap: spacing.sm },
  overviewEmptyIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.full,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  overviewEmptyIconText: { color: theme.colors.brand, fontSize: typography.size['2xl'], fontWeight: typography.weight.bold },
  emptyTitle: { color: theme.colors.textStrong, fontSize: typography.size.md, fontWeight: typography.weight.semibold, textAlign: 'center' },
  emptyDescription: {
    color: theme.colors.textSubtle,
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.md,
    textAlign: 'center',
    maxWidth: 270,
  },
  transactionsCard: { alignItems: 'center', paddingVertical: spacing['2xl'], gap: spacing.sm },
  footerNote: {
    color: theme.colors.textDisabled,
    fontSize: typography.size.xs,
    letterSpacing: typography.letterSpacing.wide,
    textAlign: 'center',
  },
});
