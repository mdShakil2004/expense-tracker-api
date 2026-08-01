import { promises as fs } from 'fs';
import path from 'path';
import { Expense } from '../models/expense';

const DATA_FILE_PATH = path.join(__dirname, '..', 'data', 'expenses.json');

export async function readExpenses(): Promise<Expense[]> {
  try {
    const fileContents = await fs.readFile(DATA_FILE_PATH, 'utf-8');
    return JSON.parse(fileContents) as Expense[];
  } catch (error) {
    if (isFileNotFoundError(error)) {
      return [];
    }
    throw error;
  }
}

export async function writeExpenses(expenses: Expense[]): Promise<void> {
  const serialized = JSON.stringify(expenses, null, 2);
  await fs.writeFile(DATA_FILE_PATH, serialized, 'utf-8');
}

function isFileNotFoundError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code: string }).code === 'ENOENT';
}
