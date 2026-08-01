# Smart Expense Tracker API

A lightweight REST API for recording personal expenses, filtering them by category, and computing spending totals — built with Express and TypeScript, backed by local JSON file storage.

## Features

- Create, list, filter, and delete expenses
- Compute total spend across all expenses or scoped to a single category
- Strict request validation with descriptive error messages
- Centralized error handling with consistent JSON error responses
- Interactive API documentation via Swagger UI
- Fully typed with TypeScript, no `any` types
- Integration test suite covering every endpoint and edge case

## Tech Stack

| Layer          | Technology                          |
|----------------|--------------------------------------|
| Runtime        | Node.js                             |
| Framework      | Express                             |
| Language       | TypeScript                          |
| Storage        | Local JSON file (`fs/promises`)     |
| Testing        | Jest + Supertest                    |
| Documentation  | swagger-jsdoc + swagger-ui-express  |
| ID Generation  | uuid                                |

## Folder Structure

```text
expense-tracker-api/
├── README.md
├── AI_NOTES.md
├── package.json
├── tsconfig.json
├── jest.config.js
├── .gitignore
├── src/
│   ├── app.ts                       # Express app assembly
│   ├── server.ts                    # HTTP server entry point
│   ├── routes/
│   │   └── expense.routes.ts        # Route definitions + Swagger annotations
│   ├── controllers/
│   │   └── expense.controller.ts    # HTTP request/response handling
│   ├── services/
│   │   └── expense.service.ts       # Business logic
│   ├── models/
│   │   └── expense.ts               # TypeScript interfaces
│   ├── utils/
│   │   ├── fileStorage.ts           # Async JSON file read/write helpers
│   │   ├── httpError.ts             # Custom error class with status codes
│   │   ├── validateExpense.ts       # Input validation
│   │   └── swagger.ts               # OpenAPI spec generation
│   ├── middleware/
│   │   └── errorHandler.ts          # Centralized error handling
│   └── data/
│       └── expenses.json            # Data store
└── tests/
    └── expense.test.ts              # Integration tests
```

## Installation

```bash
npm install
```

## Running the API

Development mode (auto-restarts on file changes):

```bash
npm run dev
```

Production build:

```bash
npm run build
npm start
```

The server starts on `http://localhost:3000` by default. Set the `PORT` environment variable to use a different port.

## Running Tests

```bash
npm test
```

Tests reset `src/data/expenses.json` before each test case, so the suite is deterministic and can be run repeatedly without side effects.

## API Documentation

Once the server is running, interactive Swagger docs are available at:

```
http://localhost:3000/api-docs
```

## API Endpoints

### Create an Expense

`POST /expenses`

**Request body**

```json
{
  "title": "Groceries",
  "amount": 150,
  "category": "Food",
  "date": "2024-01-15"
}
```

**Response — `201 Created`**

```json
{
  "id": "8f14e45f-ceea-4c9e-b6a1-2f0a1c3a4b5c",
  "title": "Groceries",
  "amount": 150,
  "category": "Food",
  "date": "2024-01-15"
}
```

**Response — `400 Bad Request`** (invalid input)

```json
{
  "error": "title is required and must be a non-empty string"
}
```

### Get All Expenses

`GET /expenses`

**Response — `200 OK`**

```json
[
  {
    "id": "8f14e45f-ceea-4c9e-b6a1-2f0a1c3a4b5c",
    "title": "Groceries",
    "amount": 150,
    "category": "Food",
    "date": "2024-01-15"
  }
]
```

### Filter Expenses by Category

`GET /expenses?category=Food`

Returns the same array shape as above, filtered to expenses whose category matches (case-insensitive).

### Get Total Expenses

`GET /expenses/summary`

**Response — `200 OK`**

```json
{
  "total": 2500
}
```

### Get Total by Category

`GET /expenses/summary?category=Food`

**Response — `200 OK`**

```json
{
  "category": "Food",
  "total": 1200
}
```

### Delete an Expense

`DELETE /expenses/:id`

**Response — `204 No Content`**

**Response — `404 Not Found`** (unknown id)

```json
{
  "error": "Expense not found"
}
```

## Validation Rules

| Field    | Rules                                              |
|----------|-----------------------------------------------------|
| title    | Required, non-empty string (trimmed)                |
| amount   | Required, number, must be greater than 0             |
| category | Required, non-empty string                          |
| date     | Required, must be a valid ISO date string            |

Requests failing any of these rules return `400 Bad Request` with a descriptive error message.
