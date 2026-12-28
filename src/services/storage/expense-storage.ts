import * as FileSystem from 'expo-file-system/legacy';

import { DEFAULT_CATEGORIES } from '@/src/features/expenses/constants/default-categories';
import type { Expense, ExpenseCategory } from '@/src/features/expenses/types/expense';

export const CURRENT_SCHEMA_VERSION = 2;

export type ExpenseStore = {
  version: typeof CURRENT_SCHEMA_VERSION;
  expenses: Expense[];
  categories: ExpenseCategory[];
};

const STORE_FILE = 'pennyvoice-data.json';
const TEMP_FILE = 'pennyvoice-data.tmp';
const BACKUP_FILE = 'pennyvoice-data.previous';

function getDocumentUri(fileName: string): string {
  if (!FileSystem.documentDirectory) {
    throw new Error('Local document storage is unavailable on this device.');
  }
  return FileSystem.documentDirectory + fileName;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [, year, month, day] = match;
  const parsed = new Date(Number(year), Number(month) - 1, Number(day));
  return parsed.getFullYear() === Number(year)
    && parsed.getMonth() === Number(month) - 1
    && parsed.getDate() === Number(day);
}

function validateExpense(value: unknown): value is Expense {
  if (!isRecord(value)) return false;
  return typeof value.id === 'string'
    && value.id.length > 0
    && typeof value.title === 'string'
    && value.title.trim().length > 0
    && typeof value.amount === 'number'
    && Number.isFinite(value.amount)
    && value.amount > 0
    && typeof value.categoryId === 'string'
    && typeof value.date === 'string'
    && isValidDate(value.date)
    && (value.notes === undefined || typeof value.notes === 'string')
    && typeof value.createdAt === 'string'
    && !Number.isNaN(Date.parse(value.createdAt))
    && typeof value.updatedAt === 'string'
    && !Number.isNaN(Date.parse(value.updatedAt));
}

function validateCategory(value: unknown): value is ExpenseCategory {
  if (!isRecord(value)) return false;
  return typeof value.id === 'string'
    && value.id.length > 0
    && typeof value.name === 'string'
    && value.name.trim().length > 0
    && typeof value.color === 'string'
    && /^#[0-9a-fA-F]{6}$/.test(value.color)
    && typeof value.isDefault === 'boolean';
}

function validateStoreShape(value: unknown): ExpenseStore {
  if (!isRecord(value) || !Array.isArray(value.expenses) || !Array.isArray(value.categories)) {
    throw new Error('The backup file does not contain a valid PennyVoice data store.');
  }

  if (!value.expenses.every(validateExpense) || !value.categories.every(validateCategory)) {
    throw new Error('The data contains invalid expenses or categories. No data was changed.');
  }

  const expenses = value.expenses;
  const categories = value.categories;
  const expenseIds = new Set(expenses.map((item) => item.id));
  const categoryIds = new Set(categories.map((item) => item.id));

  if (expenseIds.size !== expenses.length || categoryIds.size !== categories.length) {
    throw new Error('The data contains duplicate IDs. No data was changed.');
  }
  if (expenses.some((item) => !categoryIds.has(item.categoryId))) {
    throw new Error('Some expenses refer to missing categories. No data was changed.');
  }

  return {
    version: CURRENT_SCHEMA_VERSION,
    expenses: expenses as Expense[],
    categories: categories as ExpenseCategory[],
  };
}

function migrateStore(value: unknown): ExpenseStore {
  if (!isRecord(value)) {
    throw new Error('Saved expense data is unreadable. Your original file has been preserved.');
  }

  if (value.version === 1) {
    // Version 1 already used the same expense/category fields. Version 2 adds strict validation.
    return validateStoreShape(value);
  }
  if (value.version !== CURRENT_SCHEMA_VERSION) {
    throw new Error(
      'This PennyVoice data version is not supported by this app version. Your data was not changed.',
    );
  }
  return validateStoreShape(value);
}

export function parseExpenseStore(raw: string): ExpenseStore {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    throw new Error('The JSON file is damaged or incomplete. Your saved data was not changed.');
  }
  return migrateStore(parsed);
}

let writeQueue: Promise<void> = Promise.resolve();

async function writeStoreSafely(store: ExpenseStore): Promise<void> {
  const serialized = JSON.stringify(store, null, 2);
  const storeUri = getDocumentUri(STORE_FILE);
  const tempUri = getDocumentUri(TEMP_FILE);
  const previousUri = getDocumentUri(BACKUP_FILE);

  await FileSystem.writeAsStringAsync(tempUri, serialized);
  // Verify the temporary file before replacing the last known-good store.
  const verification = await FileSystem.readAsStringAsync(tempUri);
  parseExpenseStore(verification);

  const currentInfo = await FileSystem.getInfoAsync(storeUri);
  const previousInfo = await FileSystem.getInfoAsync(previousUri);
  if (previousInfo.exists) await FileSystem.deleteAsync(previousUri, { idempotent: true });

  let movedCurrent = false;
  try {
    if (currentInfo.exists) {
      await FileSystem.moveAsync({ from: storeUri, to: previousUri });
      movedCurrent = true;
    }
    await FileSystem.moveAsync({ from: tempUri, to: storeUri });
    if (movedCurrent) await FileSystem.deleteAsync(previousUri, { idempotent: true });
  } catch (error) {
    const currentAfterFailure = await FileSystem.getInfoAsync(storeUri);
    if (movedCurrent && !(currentAfterFailure.exists)) {
      await FileSystem.moveAsync({ from: previousUri, to: storeUri });
    }
    throw error;
  }
}

export async function writeExpenseStore(store: ExpenseStore): Promise<void> {
  const validated = validateStoreShape(store);
  const operation = writeQueue.then(() => writeStoreSafely(validated));
  writeQueue = operation.catch(() => undefined);
  await operation;
}

export async function readExpenseStore(): Promise<ExpenseStore> {
  const storeUri = getDocumentUri(STORE_FILE);
  const info = await FileSystem.getInfoAsync(storeUri);

  if (!info.exists) {
    const initial: ExpenseStore = {
      version: CURRENT_SCHEMA_VERSION,
      expenses: [],
      categories: DEFAULT_CATEGORIES,
    };
    await writeExpenseStore(initial);
    return initial;
  }

  try {
    const raw = await FileSystem.readAsStringAsync(storeUri);
    const store = parseExpenseStore(raw);
    if (isRecord(JSON.parse(raw)) && (JSON.parse(raw) as Record<string, unknown>).version !== CURRENT_SCHEMA_VERSION) {
      await writeExpenseStore(store);
    }
    return store;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown storage error.';
    throw new Error(`Unable to read saved expenses: ${message}`);
  }
}

export async function exportExpenseStoreJson(): Promise<string> {
  const store = await readExpenseStore();
  return JSON.stringify(store, null, 2);
}

export async function restoreExpenseStoreJson(raw: string): Promise<void> {
  const restored = parseExpenseStore(raw);
  await writeExpenseStore(restored);
}

export async function createExpenseBackupFile(): Promise<string> {
  const contents = await exportExpenseStoreJson();
  const uri = getDocumentUri(`pennyvoice-backup-${new Date().toISOString().slice(0, 10)}.json`);
  await FileSystem.writeAsStringAsync(uri, contents);
  return uri;
}

export async function createExpenseCsvFile(): Promise<string> {
  const store = await readExpenseStore();
  const categories = new Map(store.categories.map((category) => [category.id, category.name]));
  const escapeCsv = (value: string | number): string => {
    const text = String(value);
    return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  };
  const rows = [
    ['Date', 'Title', 'Category', 'Amount (INR)', 'Notes'],
    ...store.expenses.map((expense) => [
      expense.date,
      expense.title,
      categories.get(expense.categoryId) ?? 'Unknown',
      expense.amount.toFixed(2),
      expense.notes ?? '',
    ]),
  ];
  const csv = '\uFEFF' + rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
  const uri = getDocumentUri(`pennyvoice-expenses-${new Date().toISOString().slice(0, 10)}.csv`);
  await FileSystem.writeAsStringAsync(uri, csv);
  return uri;
}
