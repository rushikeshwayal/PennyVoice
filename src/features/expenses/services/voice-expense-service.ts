import { readExpenseStore, writeExpenseStore } from '@/src/services/storage/expense-storage';
import type { Expense, ExpenseDraft } from '@/src/features/expenses/types/expense';

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  food: ['food', 'lunch', 'dinner', 'breakfast', 'snack', 'coffee', 'tea', 'restaurant'],
  transport: ['petrol', 'fuel', 'uber', 'ola', 'taxi', 'bus', 'train', 'metro', 'auto'],
  shopping: ['shopping', 'clothes', 'shirt', 'shoes', 'grocery', 'groceries'],
  bills: ['bill', 'recharge', 'electricity', 'internet', 'wifi', 'rent'],
  health: ['doctor', 'medicine', 'medical', 'hospital', 'pharmacy'],
  entertainment: ['movie', 'cinema', 'game', 'concert', 'subscription'],
};

function inferCategoryId(description: string, availableCategoryIds: Set<string>): string {
  const normalized = description.toLowerCase();
  for (const [categoryId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (availableCategoryIds.has(categoryId) && keywords.some((keyword) => normalized.includes(keyword))) {
      return categoryId;
    }
  }
  return availableCategoryIds.has('other') ? 'other' : [...availableCategoryIds][0];
}

function getLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

/** Saves an intent once. The invocation ID is the stable expense ID for retry safety. */
export async function saveVoiceExpense(
  invocationId: string,
  amount: number,
  description: string,
): Promise<Expense> {
  const title = description.trim();
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Expense amount must be greater than zero.');
  if (!title) throw new Error('Expense description is required.');

  const store = await readExpenseStore();
  const expenseId = 'voice-' + invocationId;
  const existing = store.expenses.find((expense) => expense.id === expenseId);
  if (existing) return existing;

  const categoryId = inferCategoryId(title, new Set(store.categories.map((category) => category.id)));
  if (!categoryId) throw new Error('No expense category is available.');

  const now = new Date().toISOString();
  const expense: Expense = {
    id: expenseId,
    title,
    amount,
    categoryId,
    date: getLocalDate(),
    createdAt: now,
    updatedAt: now,
  };
  store.expenses = [expense, ...store.expenses];
  await writeExpenseStore(store);
  return expense;
}
