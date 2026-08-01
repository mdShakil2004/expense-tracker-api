import { NextFunction, Request, Response } from 'express';
import * as expenseService from '../services/expense.service';
import { HttpError } from '../utils/httpError';
import { validateExpenseInput } from '../utils/validateExpense';

export async function addExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const validation = validateExpenseInput(req.body);

    if (!validation.isValid) {
      res.status(400).json({ error: validation.errors.join(', ') });
      return;
    }

    const expense = await expenseService.createExpense(req.body);
    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
}

export async function getAllExpenses(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const expenses = await expenseService.getExpenses(category);
    res.status(200).json(expenses);
  } catch (error) {
    next(error);
  }
}

export async function getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const total = await expenseService.getTotal(category);

    if (category) {
      res.status(200).json({ category, total });
      return;
    }

    res.status(200).json({ total });
  } catch (error) {
    next(error);
  }
}

export async function removeExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;

    if (!id) {
      throw new HttpError(400, 'Expense id is required');
    }

    await expenseService.deleteExpense(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
