import { readExpenseStore, writeExpenseStore } from '@/src/services/storage/expense-storage';
import type { Expense, ExpenseCategory, ExpenseDraft } from '@/src/features/expenses/types/expense';

function createId(prefix: string): string {
  return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

export async function getExpenses(): Promise<Expense[]> {
  const store = await readExpenseStore();
  return store.expenses.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

export async function getCategories(): Promise<ExpenseCategory[]> {
  return (await readExpenseStore()).categories.sort((a, b) => a.name.localeCompare(b.name));
}

export async function saveExpense(draft: ExpenseDraft, id?: string): Promise<Expense> {
  const store = await readExpenseStore();
  if (!store.categories.some((category) => category.id === draft.categoryId)) {
    throw new Error('Choose an available category.');
  }
  const now = new Date().toISOString();
  const existing = id ? store.expenses.find((expense) => expense.id === id) : undefined;
  const expense: Expense = {
    ...draft,
    id: existing?.id ?? createId('expense'),
    title: draft.title.trim(),
    notes: draft.notes?.trim() || undefined,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  store.expenses = existing
    ? store.expenses.map((item) => item.id === id ? expense : item)
    : [expense, ...store.expenses];
  await writeExpenseStore(store);
  return expense;
}

export async function deleteExpense(id: string): Promise<void> {
  const store = await readExpenseStore();
  store.expenses = store.expenses.filter((expense) => expense.id !== id);
  await writeExpenseStore(store);
}

export async function addCategory(name: string): Promise<ExpenseCategory> {
  const store = await readExpenseStore();
  const normalized = name.trim();
  if (!normalized) throw new Error('Enter a category name.');
  if (store.categories.some((category) => category.name.toLowerCase() === normalized.toLowerCase())) {
    throw new Error('That category already exists.');
  }
  const category: ExpenseCategory = {
    id: createId('category'),
    name: normalized,
    color: '#87948C',
    isDefault: false,
  };
  store.categories = [...store.categories, category];
  await writeExpenseStore(store);
  return category;
}

export async function removeCategory(id: string): Promise<void> {
  const store = await readExpenseStore();
  const category = store.categories.find((item) => item.id === id);
  if (!category) return;
  if (category.isDefault) throw new Error('Default categories cannot be deleted.');
  if (store.expenses.some((expense) => expense.categoryId === id)) {
    throw new Error('This category is used by expenses. Move or delete those expenses first.');
  }
  store.categories = store.categories.filter((item) => item.id !== id);
  await writeExpenseStore(store);
}
