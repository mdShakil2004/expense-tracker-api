# AI_NOTES

Honest notes on how AI assistance was used while building this project.

## Where AI Helped

- **Scaffolding the layered architecture.** I described the route → controller → service → storage separation I wanted, and the AI generated the initial file skeletons following that structure. This saved time on boilerplate (import wiring, Express router setup, TypeScript interface definitions).
- **Swagger/OpenAPI annotations.** Writing JSDoc-style `@openapi` comments by hand is tedious and easy to get subtly wrong (indentation, schema references). The AI generated these directly on top of the actual route handlers, which meant they stayed in sync with the real request/response shapes.
- **Test case enumeration.** I asked the AI to make sure the test suite covered every scenario in the assignment brief (create, validation failure, list, filter, both summary variants, delete, delete-not-found). It's easy to forget the "delete non-existent expense" case when writing tests quickly by hand — having it enumerated up front caught that.
- **Edge case validation logic.** The `validateExpenseInput` function's handling of `NaN`, non-object payloads, and empty-string-after-trim cases came from the AI flagging cases I hadn't initially considered.

## What I Manually Verified

- Ran `npx tsc --noEmit` to confirm the entire project compiles cleanly under `strict` mode with no `any` leakage.
- Ran the full Jest/Supertest suite (`npm test`) and confirmed all 8 tests pass, including a clean re-run to check for test pollution between cases (the `beforeEach` file reset was specifically checked by running tests twice in a row and comparing output).
- Manually traced the route registration order in `expense.routes.ts` — Express matches `/summary` and `/:id` in registration order, and if `/:id` had been declared first, a request to `/expenses/summary` would have been incorrectly captured by the delete route's `:id` param. I confirmed `/summary` is registered before `/:id`.
- Verified the 404 vs 400 status code choice for delete: a malformed/missing `id` param returns 400, while a well-formed but non-existent id returns 404. This distinction wasn't explicit in the original brief, so I decided on it and manually checked both paths return the correct code.
- Checked that `fileStorage.ts` handles a missing `expenses.json` file gracefully (returns `[]` instead of throwing), since a fresh clone or CI environment might not have the file yet.

## Design Decisions

- **Storage layer talks only to `expense.service.ts`.** Controllers never import `fileStorage` directly — this was a deliberate choice to keep the "no file operations inside controllers" requirement enforceable, not just aspirational.
- **Validation lives in a standalone function, not middleware.** I considered writing a generic Express validation middleware, but for a single resource with one shape, a plain function called from the controller was simpler to read and test in isolation without needing to mock `req`/`res`.
- **Custom `HttpError` class instead of string-based error checking.** Rather than having the error middleware inspect `err.message` to decide the status code, `HttpError` carries the status code explicitly. This makes the service layer's intent obvious at the throw site (`throw new HttpError(404, 'Expense not found')`) and keeps the middleware dumb and generic.
- **Category filtering and matching is case-insensitive.** The brief didn't specify this, but I judged it more realistic — a user typing `food` shouldn't get a different result than `Food`. IDs remain case-sensitive since they're UUIDs.
- **`app.ts` and `server.ts` are split.** This is a standard pattern so Supertest can import the configured `app` in tests without binding an actual port, avoiding port conflicts in CI or parallel test runs.

## Suggestions Rejected

- **AI initially suggested adding a generic `validate` middleware factory (e.g., a reusable `validateBody(schema)` higher-order function) for future extensibility.** I rejected this — the brief only has one resource, and introducing a generic validation abstraction for a single use case would be over-engineering. Enough to have one plain, testable validation function.
- **AI suggested caching the in-memory expense list to avoid re-reading the JSON file on every request.** I rejected this because the file is the single source of truth in this design, and caching would introduce state-synchronization bugs (e.g., stale cache if the file were edited externally) for a negligible performance gain at this scale.
- **AI proposed using `express-validator` as a dependency for input validation.** I decided a hand-rolled validation function was more appropriate here — it avoids adding an extra dependency for four straightforward field checks, and keeps the validation logic transparent and easy to review in a hiring-assessment context.
- **AI suggested returning `200 OK` with an empty body for delete instead of `204 No Content`.** The assignment explicitly specifies `204 No Content`, so I kept the spec's requirement rather than the AI's alternative.
