# Architecture

## Layering

Every feature is split into 4 layers. Imports only flow downward.

```
routes.ts   ──► service.ts   ──► repository.ts   ──► db/schema.ts
   (HTTP)         (logic)           (drizzle)            (tables)
     │
     └─► schemas.ts (zod) ──► types.ts (inferred)
```

- **routes.ts** - `express.Router()`. No SQL, no domain logic. Validates input with the `validate` middleware, calls a service, shapes the response. Throws via `HttpError`.
- **service.ts** - business logic + DTO shaping. Owns transactional intent (e.g. "creating an invoice may auto-create a client"). Calls repositories.
- **repository.ts** - the only place that talks to drizzle. Returns row types directly. Transactions live here.
- **schemas.ts** - zod schemas for input. Frontend can re-import these if you decide to publish them.

## File map

```
invoice-app-backend/
├── docs/                       this folder
├── drizzle/                    generated migrations + meta (commit these)
├── data/                       runtime DB file (gitignored)
├── src/
│   ├── index.ts                boot + listen
│   ├── app.ts                  buildApp() factory - mount new routers here
│   ├── config/
│   │   └── env.ts              zod-validated env
│   ├── db/
│   │   ├── client.ts           better-sqlite3 + drizzle, WAL + foreign_keys on
│   │   ├── schema.ts           tables, indexes, FKs, CHECK constraints
│   │   ├── migrate.ts          tsx script for `db:migrate`
│   │   ├── seed.ts             tsx script for `db:seed`
│   │   └── seed-data.ts        canonical mock invoices ported from frontend
│   ├── middleware/
│   │   ├── error-handler.ts    HttpError, ZodError, fallback -> envelope
│   │   ├── validate.ts         zod source validator
│   │   └── logger.ts           (reserved - currently morgan in app.ts)
│   ├── lib/
│   │   ├── id.ts               short ID generators
│   │   └── overdue.ts          derived status helper
│   ├── routes/
│   │   └── health.ts           /healthz + /api/v1/health
│   └── features/
│       ├── invoices/   (routes, service, repository, schemas, index.ts)
│       ├── clients/    (routes, service, repository, schemas, index.ts)
│       └── payments/   (routes, service, schemas, index.ts - no repo, stateless)
├── tests/
│   ├── setup.ts                forces :memory: + applies migrations
│   ├── helpers.ts              buildApp(), resetDb(), insertClient()
│   ├── health.test.ts
│   ├── clients.test.ts
│   ├── invoices.test.ts
│   └── payments.test.ts
├── CLAUDE.md                   coding conventions
├── drizzle.config.ts
├── tsconfig.json
└── vitest.config.ts
```

## Conventions

- **Files cap at 200 LOC.** At 200, split. See `CLAUDE.md`.
- **Public API of a feature = its `index.ts`.** Outside imports only from there.
- **`HttpError` for any non-2xx control flow.** Don't `res.status(...).json(...)` inside services - throw and let the error middleware do it.
- **zod schemas live with the feature**, not in a global folder. Re-export through `index.ts` only if cross-feature.
- **No magic strings.** Status enum, sort keys, etc., live in schemas.
- **Transactions in repositories**, not services. Services compose calls; repositories own atomicity.

## Error envelope

Every non-2xx response:

```json
{
	"error": {
		"code": "invoice_not_found",
		"message": "Invoice ABC not found",
		"details": null
	}
}
```

| Code                | When                                  |
| ------------------- | ------------------------------------- |
| `validation_error`  | zod parse failure (body/query/params) |
| `not_found`         | Unmatched route                       |
| `invoice_not_found` | GET/PATCH/DELETE on missing id        |
| `client_not_found`  | GET/PATCH on missing client id        |
| `invalid_client`    | POST invoice with bad clientId        |
| `internal_error`    | Unhandled - check server logs         |

`details` is `ZodError.flatten()` shape for `validation_error`. Frontend can pluck field errors.

## Derived status

`invoices.status` is one of `paid | pending | overdue | draft`. **`overdue` is never stored** - it's computed at read time in `lib/overdue.ts`:

```
storedStatus === "pending" && paymentDue < today  =>  overdue
```

This keeps the DB free of stale state across timezones and clock drift. Persisted column is whatever the user marked.

## Adding a new feature

1. `mkdir src/features/<name>` with `routes.ts`, `service.ts`, `schemas.ts`, `index.ts` (+ optional `repository.ts`).
2. Export `<name>Router` from `index.ts`.
3. Mount in `src/app.ts`: `app.use("/api/v1/<name>", <name>Router)`.
4. Add zod schemas to `schemas.ts`. Validate with `validate(schema, "body" | "query" | "params")`.
5. If you touch the DB: update `schema.ts`, run `db:generate`, commit the migration.
6. Add a test file under `tests/`.
