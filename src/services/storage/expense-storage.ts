import * as FileSystem from 'expo-file-system/legacy';

import { DEFAULT_CATEGORIES } from '@/src/features/expenses/constants/default-categories';
import type { Expense, ExpenseCategory } from '@/src/features/expenses/types/expense';

type ExpenseStore = {
  version: 1;
  expenses: Expense[];
  categories: ExpenseCategory[];
};

const STORE_FILE = 'pennyvoice-data.json';

function getStoreUri(): string {
  if (!FileSystem.documentDirectory) {
    throw new Error('Local document storage is unavailable on this device.');
  }
  return FileSystem.documentDirectory + STORE_FILE;
}

function isExpense(value: unknown): value is Expense {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string'
    && typeof item.title === 'string'
    && typeof item.amount === 'number'
    && Number.isFinite(item.amount)
    && typeof item.categoryId === 'string'
    && typeof item.date === 'string'
    && typeof item.createdAt === 'string'
    && typeof item.updatedAt === 'string';
}

function isCategory(value: unknown): value is ExpenseCategory {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string'
    && typeof item.name === 'string'
    && typeof item.color === 'string'
    && typeof item.isDefault === 'boolean';
}

function parseStore(raw: string): ExpenseStore {
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object') throw new Error('Saved expense data is invalid.');
  const value = parsed as Record<string, unknown>;
  if (!Array.isArray(value.expenses) || !Array.isArray(value.categories)) {
    throw new Error('Saved expense data is incomplete.');
  }
  return {
    version: 1,
    expenses: value.expenses.filter(isExpense),
    categories: value.categories.filter(isCategory),
  };
}

export async function readExpenseStore(): Promise<ExpenseStore> {
  const uri = getStoreUri();
  const info = await FileSystem.getInfoAsync(uri);
  if (!info.exists) {
    const initial: ExpenseStore = { version: 1, expenses: [], categories: DEFAULT_CATEGORIES };
    await writeExpenseStore(initial);
    return initial;
  }
  const raw = await FileSystem.readAsStringAsync(uri);
  return parseStore(raw);
}

export async function writeExpenseStore(store: ExpenseStore): Promise<void> {
  await FileSystem.writeAsStringAsync(getStoreUri(), JSON.stringify(store));
}
