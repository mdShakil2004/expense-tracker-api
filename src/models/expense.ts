export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
}

export type CreateExpenseInput = Omit<Expense, 'id'>;
