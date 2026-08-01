import { promises as fs } from 'fs';
import path from 'path';
import request from 'supertest';
import app from '../src/app';

const DATA_FILE_PATH = path.join(__dirname, '..', 'src', 'data', 'expenses.json');

async function resetExpensesFile(): Promise<void> {
  await fs.writeFile(DATA_FILE_PATH, JSON.stringify([], null, 2), 'utf-8');
}

const validExpense = {
  title: 'Groceries',
  amount: 150,
  category: 'Food',
  date: '2024-01-15',
};

describe('Expense Tracker API', () => {
  beforeEach(async () => {
    await resetExpensesFile();
  });

  afterAll(async () => {
    await resetExpensesFile();
  });

  describe('POST /expenses', () => {
    it('creates a new expense and returns 201', async () => {
      const response = await request(app).post('/expenses').send(validExpense);

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        title: 'Groceries',
        amount: 150,
        category: 'Food',
        date: '2024-01-15',
      });
      expect(response.body.id).toEqual(expect.any(String));
    });

    it('returns 400 when required fields are missing or invalid', async () => {
      const response = await request(app).post('/expenses').send({
        title: '',
        amount: -10,
        category: '',
        date: 'not-a-date',
      });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /expenses', () => {
    it('returns all expenses', async () => {
      await request(app).post('/expenses').send(validExpense);
      await request(app)
        .post('/expenses')
        .send({ ...validExpense, title: 'Taxi', category: 'Transport' });

      const response = await request(app).get('/expenses');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
    });

    it('filters expenses by category', async () => {
      await request(app).post('/expenses').send(validExpense);
      await request(app)
        .post('/expenses')
        .send({ ...validExpense, title: 'Taxi', category: 'Transport' });

      const response = await request(app).get('/expenses?category=Food');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].category).toBe('Food');
    });
  });

  describe('GET /expenses/summary', () => {
    it('returns the total of all expenses', async () => {
      await request(app).post('/expenses').send({ ...validExpense, amount: 100 });
      await request(app).post('/expenses').send({ ...validExpense, amount: 200 });

      const response = await request(app).get('/expenses/summary');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ total: 300 });
    });

    it('returns the total for a specific category', async () => {
      await request(app)
        .post('/expenses')
        .send({ ...validExpense, category: 'Food', amount: 100 });
      await request(app)
        .post('/expenses')
        .send({ ...validExpense, category: 'Transport', amount: 200 });

      const response = await request(app).get('/expenses/summary?category=Food');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ category: 'Food', total: 100 });
    });
  });

  describe('DELETE /expenses/:id', () => {
    it('deletes an existing expense and returns 204', async () => {
      const createResponse = await request(app).post('/expenses').send(validExpense);
      const { id } = createResponse.body;

      const deleteResponse = await request(app).delete(`/expenses/${id}`);
      expect(deleteResponse.status).toBe(204);

      const getResponse = await request(app).get('/expenses');
      expect(getResponse.body).toHaveLength(0);
    });

    it('returns 404 when deleting a non-existing expense', async () => {
      const response = await request(app).delete('/expenses/non-existent-id');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Expense not found' });
    });
  });
});
