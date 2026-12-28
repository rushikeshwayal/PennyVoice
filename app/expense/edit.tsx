import { useEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { AppButton, AppCard, AppHeader, AppInput } from '@/src/components/ui';
import { useExpenses } from '@/src/features/expenses/hooks/use-expenses';
import { saveExpense } from '@/src/features/expenses/services/expense-service';
import { spacing, theme, typography } from '@/src/theme';

export default function ExpenseFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { expenses, categories, refresh } = useExpenses();
  const existing = useMemo(() => expenses.find((item) => item.id === id), [expenses, id]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [categoryId, setCategoryId] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setAmount(String(existing.amount));
      setDate(existing.date);
      setCategoryId(existing.categoryId);
      setNotes(existing.notes ?? '');
    }
  }, [existing]);

  useEffect(() => {
    if (!categoryId && categories.length) setCategoryId(categories[0].id);
  }, [categories, categoryId]);

  async function handleSave() {
    const numericAmount = Number(amount);
    if (!title.trim()) {
      Alert.alert('Description required', 'Add a short description for this expense.');
      return;
    }
    if (!amount.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      Alert.alert('Check the amount', 'Enter an amount greater than zero.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
      Alert.alert('Check the date', 'Use the date format YYYY-MM-DD.');
      return;
    }
    if (!categoryId) {
      Alert.alert('Choose a category', 'Select a category before saving.');
      return;
    }
    try {
      setSaving(true);
      await saveExpense({ title: title.trim(), amount: numericAmount, date, categoryId, notes }, id);
      await refresh();
      router.back();
    } catch (error) {
      Alert.alert('Could not save expense', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <AppHeader title={id ? 'Edit expense' : 'Add expense'} subtitle="Keep a clear record of where your money goes." />
        <AppCard padding="2xl" style={styles.form}>
          <AppInput label="What did you spend on?" value={title} onChangeText={setTitle} placeholder="e.g. Lunch, petrol, groceries" autoCapitalize="sentences" />
          <AppInput label="Amount (₹)" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" />
          <AppInput label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} placeholder="2026-12-28" />
          <View style={styles.field}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.chips}>
              {categories.map((category) => (
                <Text
                  accessibilityRole="button"
                  accessibilityState={{ selected: categoryId === category.id }}
                  key={category.id}
                  onPress={() => setCategoryId(category.id)}
                  style={[styles.chip, categoryId === category.id && styles.chipSelected]}
                >
                  {category.name}
                </Text>
              ))}
            </View>
          </View>
          <AppInput label="Notes (optional)" value={notes} onChangeText={setNotes} placeholder="Add a little more detail" multiline numberOfLines={3} />
        </AppCard>
        <AppButton onPress={() => void handleSave()} loading={saving} fullWidth size="large">
          {id ? 'Save changes' : 'Save expense'}
        </AppButton>
        <AppButton onPress={() => router.back()} variant="ghost" fullWidth>Cancel</AppButton>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: spacing['2xl'], paddingTop: spacing['6xl'], paddingBottom: spacing['3xl'], gap: spacing['2xl'] },
  form: { gap: spacing.lg },
  field: { gap: spacing.sm },
  label: { color: theme.colors.text, fontSize: typography.size.sm, fontWeight: typography.weight.semibold },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { overflow: 'hidden', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 20, color: theme.colors.textMuted, backgroundColor: theme.colors.surfaceMuted, fontSize: typography.size.sm },
  chipSelected: { color: theme.colors.surface, backgroundColor: theme.colors.brand },
});
