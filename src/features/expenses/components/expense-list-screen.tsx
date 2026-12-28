import { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton, AppCard, AppHeader, AppInput, TransactionRow } from '@/src/components/ui';
import { useExpenses } from '@/src/features/expenses/hooks/use-expenses';
import { deleteExpense } from '@/src/features/expenses/services/expense-service';
import { spacing, theme, typography } from '@/src/theme';

type Period = 'all' | 'month' | 'week';

export function ExpenseListScreen() {
  const { expenses, categories, loading, error, refresh } = useExpenses();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>('all');
  const filtered = useMemo(() => {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    if (period === 'week') start.setDate(today.getDate() - 6);
    return expenses.filter((expense) => {
      const category = categories.find((item) => item.id === expense.categoryId);
      const matchesQuery = (expense.title + ' ' + (category?.name ?? '') + ' ' + (expense.notes ?? '')).toLowerCase().includes(query.trim().toLowerCase());
      const matchesCategory = !categoryId || expense.categoryId === categoryId;
      const matchesPeriod = period === 'all' || new Date(expense.date + 'T00:00:00') >= start;
      return matchesQuery && matchesCategory && matchesPeriod;
    });
  }, [categories, categoryId, expenses, period, query]);

  function confirmDelete(id: string) {
    Alert.alert('Delete this expense?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { void deleteExpense(id).then(refresh); } },
    ]);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <AppHeader title="Activity" subtitle="Every expense, in one place." />
      <AppButton onPress={() => router.push('/expense/edit')} fullWidth size="large">＋ Add expense</AppButton>
      <AppInput value={query} onChangeText={setQuery} placeholder="Search expenses or notes" returnKeyType="search" />
      <View style={styles.filters}>
        {(['all', 'month', 'week'] as const).map((item) => (
          <Text key={item} onPress={() => setPeriod(item)} style={[styles.filter, period === item && styles.filterActive]}>
            {item === 'all' ? 'All time' : item === 'month' ? 'This month' : 'Last 7 days'}
          </Text>
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryFilters}>
        <Text onPress={() => setCategoryId(null)} style={[styles.categoryChip, !categoryId && styles.filterActive]}>All categories</Text>
        {categories.map((category) => (
          <Text key={category.id} onPress={() => setCategoryId(category.id)} style={[styles.categoryChip, categoryId === category.id && styles.filterActive]}>
            {category.name}
          </Text>
        ))}
      </ScrollView>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <Text style={styles.empty}>Loading your expenses…</Text> : filtered.length === 0 ? (
        <AppCard style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>{expenses.length ? 'No matching expenses' : 'No expenses yet'}</Text>
          <Text style={styles.empty}>{expenses.length ? 'Try changing your search or filters.' : 'Add your first expense to start tracking.'}</Text>
        </AppCard>
      ) : (
        <AppCard padding="md">
          <Text style={styles.count}>{filtered.length} {filtered.length === 1 ? 'expense' : 'expenses'}</Text>
          {filtered.map((expense) => {
            const category = categories.find((item) => item.id === expense.categoryId);
            return (
              <View key={expense.id} style={styles.expenseItem}>
                <View style={styles.row}>
                  <View style={styles.rowContent}>
                    <TransactionRow title={expense.title} category={category?.name ?? 'Other'} dateLabel={expense.date} amount={expense.amount} />
                  </View>
                  <View style={styles.actions}>
                    <Text accessibilityRole="button" onPress={() => router.push({ pathname: '/expense/edit', params: { id: expense.id } })} style={styles.action}>Edit</Text>
                    <Text accessibilityRole="button" onPress={() => confirmDelete(expense.id)} style={styles.delete}>Delete</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </AppCard>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: spacing['2xl'], paddingTop: spacing['6xl'], paddingBottom: spacing['3xl'], gap: spacing.lg },
  filters: { flexDirection: 'row', gap: spacing.sm },
  filter: { overflow: 'hidden', borderRadius: 20, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, color: theme.colors.textMuted, backgroundColor: theme.colors.surfaceMuted, fontSize: typography.size.sm },
  filterActive: { color: theme.colors.surface, backgroundColor: theme.colors.brand },
  categoryFilters: { gap: spacing.sm },
  categoryChip: { overflow: 'hidden', borderRadius: 20, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, color: theme.colors.textMuted, backgroundColor: theme.colors.surfaceMuted, fontSize: typography.size.sm },
  emptyCard: { alignItems: 'center', paddingVertical: spacing['3xl'], gap: spacing.sm },
  emptyTitle: { color: theme.colors.textStrong, fontSize: typography.size.lg, fontWeight: typography.weight.semibold },
  empty: { color: theme.colors.textMuted, fontSize: typography.size.md, textAlign: 'center' },
  count: { color: theme.colors.textSubtle, fontSize: typography.size.xs, paddingHorizontal: spacing.sm, paddingBottom: spacing.sm },
  expenseItem: { borderTopWidth: 1, borderTopColor: theme.colors.border, paddingHorizontal: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowContent: { flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { color: theme.colors.brand, fontSize: typography.size.xs, fontWeight: typography.weight.semibold, paddingVertical: spacing.md },
  delete: { color: theme.colors.danger, fontSize: typography.size.xs, fontWeight: typography.weight.semibold, paddingVertical: spacing.md },
  error: { color: theme.colors.danger, fontSize: typography.size.sm },
});
