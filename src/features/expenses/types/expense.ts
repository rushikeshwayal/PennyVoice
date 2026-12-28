export type Expense = {
  id: string;
  title: string;
  amount: number;
  categoryId: string;
  date: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type ExpenseCategory = {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
};

export type ExpenseDraft = Pick<Expense, 'title' | 'amount' | 'categoryId' | 'date'> & {
  notes?: string;
};

export type ExpenseFilters = {
  query: string;
  categoryId: string | null;
  startDate: string | null;
  endDate: string | null;
};
