import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, AppInput } from '@/src/components/ui';
import { useExpenses } from '@/src/features/expenses/hooks/use-expenses';
import { addCategory, removeCategory } from '@/src/features/expenses/services/expense-service';
import { spacing, theme, typography } from '@/src/theme';

export default function CategoriesScreen() {
  const { categories, expenses, refresh } = useExpenses();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleAdd() {
    try {
      setSaving(true);
      await addCategory(name);
      setName('');
      await refresh();
    } catch (error) {
      Alert.alert('Could not add category', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function handleRemove(id: string, categoryName: string) {
    Alert.alert('Delete category?', 'Remove "' + categoryName + '" from your categories?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
        void removeCategory(id).then(refresh).catch((error: unknown) => {
          Alert.alert('Cannot delete category', error instanceof Error ? error.message : 'Please try again.');
        });
      } },
    ]);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <AppHeader title="Categories" subtitle="Organize expenses the way you think about money." />
      <AppCard padding="lg" style={styles.addCard}>
        <AppInput label="New category" value={name} onChangeText={setName} placeholder="e.g. Pets, Travel" returnKeyType="done" />
        <AppButton onPress={() => void handleAdd()} loading={saving} disabled={!name.trim()} fullWidth>Add category</AppButton>
      </AppCard>
      <Text style={styles.heading}>YOUR CATEGORIES · {categories.length}</Text>
      <AppCard padding="md">
        {categories.map((category) => {
          const usage = expenses.filter((expense) => expense.categoryId === category.id).length;
          return (
            <View key={category.id} style={styles.categoryRow}>
              <View style={[styles.dot, { backgroundColor: category.color }]} />
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{category.name}</Text>
                <Text style={styles.usage}>{usage} {usage === 1 ? 'expense' : 'expenses'}</Text>
              </View>
              {category.isDefault ? <Text style={styles.defaultLabel}>DEFAULT</Text> : (
                <Text accessibilityRole="button" onPress={() => handleRemove(category.id, category.name)} style={styles.remove}>Remove</Text>
              )}
            </View>
          );
        })}
      </AppCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: spacing['2xl'], paddingTop: spacing['6xl'], paddingBottom: spacing['3xl'], gap: spacing.lg },
  addCard: { gap: spacing.md },
  heading: { color: theme.colors.textSubtle, fontSize: typography.size.xs, fontWeight: typography.weight.bold, letterSpacing: typography.letterSpacing.wide },
  categoryRow: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  dot: { width: 12, height: 12, borderRadius: 6 },
  categoryInfo: { flex: 1, gap: 2 },
  categoryName: { color: theme.colors.textStrong, fontSize: typography.size.md, fontWeight: typography.weight.semibold },
  usage: { color: theme.colors.textSubtle, fontSize: typography.size.xs },
  defaultLabel: { color: theme.colors.textDisabled, fontSize: typography.size.xs, fontWeight: typography.weight.semibold },
  remove: { color: theme.colors.danger, fontSize: typography.size.sm, fontWeight: typography.weight.semibold, padding: spacing.sm },
});
