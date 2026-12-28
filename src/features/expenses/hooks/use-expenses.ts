import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { getCategories, getExpenses } from '@/src/features/expenses/services/expense-service';
import type { Expense, ExpenseCategory } from '@/src/features/expenses/types/expense';

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const [nextExpenses, nextCategories] = await Promise.all([getExpenses(), getCategories()]);
      setExpenses(nextExpenses);
      setCategories(nextCategories);
    } catch {
      setError('We could not load your saved data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void refresh();
  }, [refresh]));

  return { expenses, categories, loading, error, refresh };
}
