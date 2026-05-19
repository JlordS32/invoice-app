# Handover

## Status snapshot (2026-05-19)

**Shipped:** stages 0-6 from the original [backend-plan](../../invoice-app/docs/backend-plan.md). Server boots, frontend integration verified, 16 tests passing.

| Stage | Scope                                            | Status     |
|-------|--------------------------------------------------|------------|
| 0     | Scaffold: express + tsconfig + middleware        | done       |
| 1     | Drizzle schema + migrations + seed (11 invoices) | done       |
| 2     | Invoice read endpoints                           | done       |
| 3     | Invoice write endpoints                          | done       |
| 4     | Client endpoints                                 | done       |
| 5     | Frontend wiring via Vite proxy                   | done       |
| 6     | Tests (vitest + supertest, 16 passing)           | done       |
| +     | `/payments/validate-card` (card-validator)       | done       |

## What's working

- `npm run dev` boots Express on `:8787` (tsx watch).
- `GET /api/v1/health` -> `{ status: "ok", uptime }`.
- `GET /api/v1/invoices` returns seeded invoices with derived overdue status.
- Frontend (`../invoice-app`, `npm run dev`) proxies `/api/*` and renders live data.
- `npm test` -> 16/16 passing in &lt;3s on an in-memory DB.

## What's NOT done (deliberate, see [decisions.md](./decisions.md))

- **No auth.** Single-user MVP. Anything calling the API can mutate state.
- **No rate limiting.** Add `express-rate-limit` if exposed publicly.
- **No PDF generation / email send.** Invoice "send" is just status change.
- **No client DELETE.** Refusing-by-design - `clientId` in `invoices` has `ON DELETE RESTRICT`.
- **No multi-tenancy.** All rows are global.
- **No structured logging.** morgan only. Swap to pino if needed in prod.
- **DB file lives in `./data/invoice-app.db`** (gitignored). For prod, wire a docker volume or change `DATABASE_URL`.

## Open questions (carried over from plan)

1. Single-user MVP, or wire auth in phase 1.5? Default chosen: single-user, no auth.
2. Where does the DB file live in prod? Default: `./data/invoice-app.db`, override via env.
3. Drafts: server-side persisted (current behaviour) or client-only until "send"? Currently server-side.

## Suggested next chunks

Each can ship in its own commit / PR.

- **Auth.** JWT or session middleware, `users` table, `clientsRouter` ownership scoping.
- **Invoice send + email.** Background queue (bullmq) or sync send via Postmark/Resend.
- **PDF.** Render with `@react-pdf/renderer` or puppeteer; cache to disk by invoice id.
- **Client DELETE with cascade.** Decide cascade-vs-soft-delete + UI confirm.
- **Server-Sent Events for invoice updates.** Frontend already uses react-query, fits well.
- **Production build.** `tsc` outputs to `dist/`, Dockerfile, healthcheck wired.
- **Real-time overdue cron.** A daily job that emails owners overdue summaries. Current overdue is computed at read - no notifications.

## Files to know

| File                                     | Why                                       |
|------------------------------------------|-------------------------------------------|
| `CLAUDE.md`                              | Coding conventions for the next agent     |
| `src/app.ts`                             | `buildApp()` - mount new routes here      |
| `src/db/schema.ts`                       | Drizzle schema - add tables here          |
| `src/lib/overdue.ts`                     | Where derived status lives                |
| `src/middleware/error-handler.ts`        | `HttpError` class + envelope shape        |
| `src/middleware/validate.ts`             | zod middleware for body/query/params      |
| `drizzle/`                               | Generated migrations - commit them        |
| `tests/setup.ts`                         | In-memory DB wiring for vitest            |

## When you change the schema

1. Edit `src/db/schema.ts`.
2. `npm run db:generate` -> writes new SQL into `drizzle/`.
3. `npm run db:migrate` (locally) and commit both the schema and the migration files.
4. For seeded fixtures: update `src/db/seed.ts` and `src/db/seed-data.ts`.
