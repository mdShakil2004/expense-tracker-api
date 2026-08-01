import { Router } from 'express';
import * as expenseController from '../controllers/expense.controller';

const router = Router();

/**
 * @openapi
 * /expenses:
 *   post:
 *     summary: Create a new expense
 *     tags: [Expenses]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, amount, category, date]
 *             properties:
 *               title:
 *                 type: string
 *               amount:
 *                 type: number
 *               category:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Expense created successfully
 *       400:
 *         description: Invalid input
 */
router.post('/', expenseController.addExpense);

/**
 * @openapi
 * /expenses:
 *   get:
 *     summary: Get all expenses, optionally filtered by category
 *     tags: [Expenses]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         required: false
 *     responses:
 *       200:
 *         description: A list of expenses
 */
router.get('/', expenseController.getAllExpenses);

/**
 * @openapi
 * /expenses/summary:
 *   get:
 *     summary: Get the total of all expenses, optionally scoped to a category
 *     tags: [Expenses]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         required: false
 *     responses:
 *       200:
 *         description: The computed total
 */
router.get('/summary', expenseController.getSummary);

/**
 * @openapi
 * /expenses/{id}:
 *   delete:
 *     summary: Delete an expense by id
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Expense deleted successfully
 *       404:
 *         description: Expense not found
 */
router.delete('/:id', expenseController.removeExpense);

export default router;
