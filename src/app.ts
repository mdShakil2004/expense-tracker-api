import express, { Application } from 'express';
import swaggerUi from 'swagger-ui-express';
import expenseRoutes from './routes/expense.routes';
import { errorHandler } from './middleware/errorHandler';
import { swaggerSpec } from './utils/swagger';

const app: Application = express();

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    name: "Smart Expense Tracker API",
    version: "1.0.0",
    documentation: "/api-docs"
  });
});

app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/expenses', expenseRoutes);

app.use(errorHandler);

export default app;
