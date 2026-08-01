import { randomUUID } from 'crypto';


import { CreateExpenseInput, Expense } from '../models/expense';
import { readExpenses, writeExpenses } from '../utils/fileStorage';
import { HttpError } from '../utils/httpError';

export async function createExpense(input: CreateExpenseInput): Promise<Expense> {
  const expenses = await readExpenses();

  const newExpense: Expense = {
    id: randomUUID(),
    title: input.title.trim(),
    amount: input.amount,
    category: input.category.trim(),
    date: input.date,
  };

  expenses.push(newExpense);
  await writeExpenses(expenses);

  return newExpense;
}

export async function getExpenses(category?: string): Promise<Expense[]> {
  const expenses = await readExpenses();

  if (!category) {
    return expenses;
  }

  return expenses.filter((expense) => expense.category.toLowerCase() === category.toLowerCase());
}

export async function getTotal(category?: string): Promise<number> {
  const expenses = await getExpenses(category);
  return expenses.reduce((sum, expense) => sum + expense.amount, 0);
}

export async function deleteExpense(id: string): Promise<void> {
  const expenses = await readExpenses();
  const expenseExists = expenses.some((expense) => expense.id === id);

  if (!expenseExists) {
    throw new HttpError(404, 'Expense not found');
  }

  const remainingExpenses = expenses.filter((expense) => expense.id !== id);
  await writeExpenses(remainingExpenses);
}
