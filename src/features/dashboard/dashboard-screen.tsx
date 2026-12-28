import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton, AppCard, AppHeader, TransactionRow } from '@/src/components/ui';
import { useExpenses } from '@/src/features/expenses/hooks/use-expenses';
import { radius, spacing, theme, typography } from '@/src/theme';

function formatRupees(value: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}

export function DashboardScreen() {
  const { expenses, categories } = useExpenses();
  const monthTotal = useMemo(() => {
    const now = new Date();
    return expenses.filter((expense) => {
      const date = new Date(expense.date + 'T00:00:00');
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).reduce((total, expense) => total + expense.amount, 0);
  }, [expenses]);
  const recentExpenses = expenses.slice(0, 4);

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} style={styles.screen}>
      <AppHeader
        title="Good to see you"
        subtitle="Here’s your money snapshot."
        trailingAccessory={<View style={styles.avatar}><Text style={styles.avatarText}>P</Text></View>}
      />
      <AppCard padding="2xl" style={styles.balanceCard}>
        <Text style={styles.cardEyebrow}>TRACKED EXPENSES · THIS MONTH</Text>
        <Text style={styles.balanceValue}>{formatRupees(monthTotal)}</Text>
        <Text style={styles.balanceHint}>Your spending total for the current month.</Text>
        <View style={styles.balanceDivider} />
        <View style={styles.balanceFooter}>
          <View style={styles.balanceMetric}>
            <Text style={styles.metricLabel}>RECORDED</Text>
            <Text style={styles.metricValue}>{expenses.length}</Text>
          </View>
          <View style={styles.metricSeparator} />
          <View style={styles.balanceMetric}>
            <Text style={styles.metricLabel}>CATEGORIES</Text>
            <Text style={styles.metricValue}>{categories.length}</Text>
          </View>
        </View>
      </AppCard>
      <AppButton onPress={() => router.push('/expense/edit')} fullWidth size="large">＋ Add expense</AppButton>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Spending overview</Text>
        <Text style={styles.sectionMeta}>THIS MONTH</Text>
      </View>
      <AppCard style={styles.overviewCard}>
        {expenses.length === 0 ? (
          <>
            <View style={styles.overviewEmptyIcon}><Text style={styles.overviewEmptyIconText}>↗</Text></View>
            <Text style={styles.emptyTitle}>Your insights start here</Text>
            <Text style={styles.emptyDescription}>Add a few expenses and we’ll show where your money goes.</Text>
          </>
        ) : (
          <>
            <Text style={styles.overviewAmount}>{formatRupees(monthTotal)}</Text>
            <Text style={styles.emptyDescription}>Total expenses recorded this month.</Text>
          </>
        )}
      </AppCard>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Recent transactions</Text>
        <Text onPress={() => router.navigate('/(tabs)/activity')} style={styles.sectionMeta}>SEE ALL →</Text>
      </View>
      <AppCard style={styles.transactionsCard}>
        {recentExpenses.length === 0 ? (
          <>
            <Text style={styles.emptyTitle}>Nothing to show yet</Text>
            <Text style={styles.emptyDescription}>Your transactions will appear here once you record your first expense.</Text>
          </>
        ) : recentExpenses.map((expense) => (
          <TransactionRow
            key={expense.id}
            title={expense.title}
            category={categories.find((category) => category.id === expense.categoryId)?.name ?? 'Other'}
            dateLabel={expense.date}
            amount={expense.amount}
          />
        ))}
      </AppCard>
      <Text style={styles.footerNote}>PRIVATE BY DESIGN · YOUR DATA STAYS ON THIS DEVICE</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { paddingHorizontal: spacing['2xl'], paddingTop: spacing['6xl'], paddingBottom: spacing['3xl'], gap: spacing['2xl'] },
  avatar: { width: 42, height: 42, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.surfaceMuted, borderWidth: 1, borderColor: theme.colors.border },
  avatarText: { color: theme.colors.brand, fontSize: typography.size.md, fontWeight: typography.weight.bold },
  balanceCard: { backgroundColor: theme.colors.brand, gap: spacing.md },
  cardEyebrow: { color: '#D2E4D8', fontSize: typography.size.xs, fontWeight: typography.weight.bold, letterSpacing: typography.letterSpacing.wide },
  balanceValue: { color: theme.colors.surface, fontSize: typography.size.display, lineHeight: typography.lineHeight.display, fontWeight: typography.weight.bold },
  balanceHint: { color: '#D2E4D8', fontSize: typography.size.sm, lineHeight: typography.lineHeight.sm },
  balanceDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: spacing.sm },
  balanceFooter: { flexDirection: 'row', alignItems: 'center', gap: spacing['2xl'] },
  balanceMetric: { flex: 1, gap: spacing.xs },
  metricLabel: { color: '#D2E4D8', fontSize: typography.size.xs, fontWeight: typography.weight.semibold, letterSpacing: typography.letterSpacing.wide },
  metricValue: { color: theme.colors.surface, fontSize: typography.size.lg, fontWeight: typography.weight.semibold },
  metricSeparator: { width: 1, height: 34, backgroundColor: 'rgba(255,255,255,0.2)' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: theme.colors.textStrong, fontSize: typography.size.lg, fontWeight: typography.weight.bold },
  sectionMeta: { color: theme.colors.textSubtle, fontSize: typography.size.xs, fontWeight: typography.weight.semibold, letterSpacing: typography.letterSpacing.wide },
  overviewCard: { alignItems: 'center', paddingVertical: spacing['3xl'], gap: spacing.sm },
  overviewEmptyIcon: { width: 46, height: 46, borderRadius: radius.full, backgroundColor: theme.colors.surfaceMuted, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
  overviewEmptyIconText: { color: theme.colors.brand, fontSize: typography.size['2xl'], fontWeight: typography.weight.bold },
  overviewAmount: { color: theme.colors.textStrong, fontSize: typography.size['3xl'], fontWeight: typography.weight.bold },
  emptyTitle: { color: theme.colors.textStrong, fontSize: typography.size.md, fontWeight: typography.weight.semibold, textAlign: 'center' },
  emptyDescription: { color: theme.colors.textSubtle, fontSize: typography.size.sm, lineHeight: typography.lineHeight.md, textAlign: 'center', maxWidth: 270 },
  transactionsCard: { gap: spacing.xs },
  footerNote: { color: theme.colors.textDisabled, fontSize: typography.size.xs, letterSpacing: typography.letterSpacing.wide, textAlign: 'center' },
});
