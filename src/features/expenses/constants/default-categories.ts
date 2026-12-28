import type { ExpenseCategory } from '@/src/features/expenses/types/expense';

export const DEFAULT_CATEGORIES: ExpenseCategory[] = [
  { id: 'food', name: 'Food & Drinks', color: '#D98B52', isDefault: true },
  { id: 'transport', name: 'Transport', color: '#5D8FB5', isDefault: true },
  { id: 'shopping', name: 'Shopping', color: '#A47CB8', isDefault: true },
  { id: 'bills', name: 'Bills', color: '#C18B57', isDefault: true },
  { id: 'health', name: 'Health', color: '#5E9B7A', isDefault: true },
  { id: 'entertainment', name: 'Entertainment', color: '#D17D8A', isDefault: true },
  { id: 'other', name: 'Other', color: '#87948C', isDefault: true },
];
