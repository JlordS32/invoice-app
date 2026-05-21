# invoice-app-backend

Express + TypeScript REST API powering the [`invoice-app`](../invoice-app) frontend. SQLite (better-sqlite3) + Drizzle ORM + zod.

## Stack

- **Node 20+**, ESM, strict TypeScript
- **Express 4** HTTP layer
- **better-sqlite3** + **Drizzle ORM** persistence
- **zod** for request + env validation
- **vitest** + **supertest** for tests
- **prettier** for formatting (tab indent, double quotes - see `.prettierrc`)

## Quick start

```bash
npm install
npm run db:migrate          # creates ./data/invoice-app.db
npm run db:seed             # 11 invoices + 9 clients from design mocks
npm run dev                 # http://localhost:8787
```

Health check: `curl http://localhost:8787/api/v1/health`.

## Scripts

| Command               | Purpose                                       |
| --------------------- | --------------------------------------------- |
| `npm run dev`         | `tsx watch` reload server                     |
| `npm run build`       | Compile TS to `dist/`                         |
| `npm start`           | Run the compiled `dist/index.js`              |
| `npm run typecheck`   | `tsc --noEmit`                                |
| `npm test`            | vitest run (in-memory DB)                     |
| `npm run test:watch`  | vitest watch                                  |
| `npm run db:generate` | Generate SQL migration from schema diff       |
| `npm run db:migrate`  | Apply pending migrations to the configured DB |
| `npm run db:seed`     | Wipe + re-seed the dev DB                     |
| `npm run db:studio`   | Drizzle Studio (https://local.drizzle.studio) |

## Environment

All env is validated via zod at boot (`src/config/env.ts`). Boot fails loudly on bad values.

| Var            | Default                 | Notes                                  |
| -------------- | ----------------------- | -------------------------------------- |
| `PORT`         | `8787`                  |                                        |
| `DATABASE_URL` | `./data/invoice-app.db` | Use `:memory:` for tests               |
| `NODE_ENV`     | `development`           | `production` enables `morgan combined` |
| `CORS_ORIGIN`  | `http://localhost:5173` | Frontend dev origin                    |

## Project layout

Feature-based, not technical-type-based. Cross-cutting infra (middleware, db client, config) lives at the top level. Outside a feature, only import from its `index.ts`.

```
src/
├── app.ts                   # buildApp() factory
├── index.ts                 # boot + listen
├── config/                  # env, constants
├── db/                      # drizzle client, schema, migrate, seed
├── middleware/              # cross-cutting (error-handler, validate, logger)
├── lib/                     # generic helpers (id gen, date)
├── features/
│   ├── invoices/
│   ├── clients/
│   ├── payments/
│   └── events/
│       ├── routes.ts        # express.Router(): HTTP layer
│       ├── service.ts       # business logic
│       ├── repository.ts    # drizzle queries
│       ├── schemas.ts       # zod input/output schemas
│       └── index.ts         # public API barrel (router export)
└── routes/                  # health/util routers only
```

Hard rules: routes → services → db. No SQL in routes. No file over 200 LOC.

## API

Full reference (every endpoint, every DTO, every error code): [`docs/api.md`](docs/api.md).

Endpoints at a glance:

- `GET /api/v1/health`
- `GET|POST|PATCH|DELETE /api/v1/invoices[/:id]` + `POST /api/v1/invoices/:id/mark-paid`
- `GET|POST|PATCH|DELETE /api/v1/clients[/:id]`
- `POST /api/v1/{invoices,clients}:batchArchive|batchUnarchive|batchDelete`
- `POST /api/v1/payments/validate-card`
- `GET|POST /api/v1/events`

## Running with the frontend

```bash
cd ../invoice-app
npm run dev
```

Vite proxies `/api/*` to `http://localhost:8787`. Open http://localhost:5173.

## Testing

```bash
npm test
```

Tests use an in-memory SQLite DB (set via `DATABASE_URL=:memory:` in `tests/setup.ts`) and `supertest` to hit the Express app directly without binding a port.

## Docs

| File                   | What's in it                                  |
| ---------------------- | --------------------------------------------- |
| `docs/api.md`          | Self-contained HTTP API reference             |
| `docs/architecture.md` | Layer diagram, request flow, design decisions |
| `docs/data-model.md`   | SQLite schema, relationships, indexes         |
| `docs/dev-setup.md`    | Setup + daily workflow + troubleshooting      |
| `docs/decisions.md`    | ADR-style notes on key choices                |
| `docs/handover.md`     | High-level handover bundle                    |

## License

Private. Not for redistribution.
