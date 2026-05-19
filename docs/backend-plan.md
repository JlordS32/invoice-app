# Backend Plan

Small invoice app. SQLite for storage. Type-safe end-to-end with the existing React + TS stack.

## Stack Choice

| Layer       | Pick                  | Why                                                          |
|-------------|----------------------|--------------------------------------------------------------|
| Runtime     | Node 20+             | Native fetch, stable, matches Vite dev env                   |
| HTTP        | **Express 4**        | Familiar, huge ecosystem, sufficient for a small CRUD app    |
| DB driver   | **better-sqlite3**   | Sync API, fast, no async overhead for SQLite                 |
| ORM         | **Drizzle**          | Type-safe schema + queries, lightweight migrations           |
| Validation  | **zod**              | Already installed, used both ends                            |
| Auth        | (defer)              | Out of scope phase 1                                         |
| Dev tooling | tsx                  | Fast TS execution for dev server                             |

Express middleware: `cors`, `morgan` (logging), `express.json()`. Validation via a small `validate(schema)` middleware wrapping zod.

## Repo Layout

Server lives in `server/` at repo root, separate from `src/` (frontend). One package.json - share types via a shared folder.

```
invoice-app/
├── src/                       # frontend (existing)
├── server/
│   ├── src/
│   │   ├── index.ts           # Express app bootstrap + listen
│   │   ├── app.ts             # buildApp() - returns express instance (testable)
│   │   ├── db/
│   │   │   ├── client.ts      # better-sqlite3 + drizzle init
│   │   │   ├── schema.ts      # drizzle schema (invoices, items, clients)
│   │   │   └── seed.ts        # seed script (uses existing mock data)
│   │   ├── routes/
│   │   │   ├── invoices.ts    # express.Router(): GET/POST/PATCH/DELETE
│   │   │   └── clients.ts     # express.Router(): GET/POST
│   │   ├── middleware/
│   │   │   ├── error-handler.ts  # 4-arg error middleware, error envelope
│   │   │   ├── validate.ts       # zod -> req.body/query parser
│   │   │   └── logger.ts         # morgan wrapper
│   │   └── lib/
│   │       └── id.ts          # short ID generator (RT3080-style)
│   ├── drizzle/               # generated migrations (sql + meta)
│   ├── drizzle.config.ts
│   └── tsconfig.json
├── shared/
│   └── invoice-schema.ts      # zod schemas + inferred types, imported by both sides
└── data/
    └── invoice-app.db         # gitignored
```

## Data Model

Three tables. Foreign keys ON. Items normalised so per-line edits don't bloat the invoice row.

```ts
// server/src/db/schema.ts (sketch)

clients (
  id          text primary key,        // nanoid
  name        text not null,
  email       text,
  street      text, city text, post_code text, country text,
  created_at  integer not null         // unix ms
)

invoices (
  id            text primary key,      // short code, e.g. RT3080
  client_id     text not null references clients(id),
  description   text not null,
  status        text not null check (status in ('paid','pending','overdue','draft')),
  payment_terms integer not null,
  created_at    text not null,         // ISO date
  payment_due   text not null,         // ISO date
  sender_street text, sender_city text, sender_post_code text, sender_country text,
  total         real not null
)

invoice_items (
  id          integer primary key autoincrement,
  invoice_id  text not null references invoices(id) on delete cascade,
  name        text not null,
  quantity    integer not null,
  price       real not null,
  total       real not null,
  position    integer not null         // for stable ordering
)
```

Indexes: `invoices(client_id)`, `invoices(status)`, `invoices(payment_due)`.

`overdue` is **derived**, not stored - cron/computed on read. Store `pending` + `paymentDue`; mark overdue when `paymentDue < today` in the SELECT.

## API Surface (Phase 1)

Versioned at `/api/v1`. JSON in/out. Error envelope `{ error: { code, message, details? } }`.

| Method | Path                    | Body / Query                                | Returns                |
|--------|-------------------------|---------------------------------------------|------------------------|
| GET    | /api/v1/invoices        | `?status=&q=&from=&to=&sort=&limit=&offset=`| `{ data, total }`      |
| GET    | /api/v1/invoices/:id    | -                                           | `Invoice`              |
| POST   | /api/v1/invoices        | `InvoiceInput`                              | `Invoice` (201)        |
| PATCH  | /api/v1/invoices/:id    | partial `InvoiceInput`                      | `Invoice`              |
| POST   | /api/v1/invoices/:id/mark-paid | -                                    | `Invoice`              |
| DELETE | /api/v1/invoices/:id    | -                                           | 204                    |
| GET    | /api/v1/clients         | `?q=`                                       | `{ data }`             |
| POST   | /api/v1/clients         | `ClientInput`                               | `Client` (201)         |

All bodies validated via zod schemas in `shared/invoice-schema.ts`. Same schemas drive frontend forms.

## Stages

Each stage = independent chunk, ends with a commit. Stages 2-4 parallelizable via subagents.

### Stage 0 - scaffold (~30 min)
- Add `server/`, install express, cors, morgan, better-sqlite3, drizzle-orm, drizzle-kit, tsx, @types/express, @types/cors, @types/morgan
- `buildApp()` factory pattern (so tests can spin up app without listening)
- Boot script `npm run server:dev` (tsx watch src/index.ts)
- Healthcheck route `GET /healthz`
- Add `concurrently` so `npm run dev` runs Vite + server
- Vite proxy `/api -> http://localhost:8787`
- **Commit:** `feat(server): scaffold express + sqlite server`

### Stage 1 - schema + migrations + seed
- Drizzle schema for clients/invoices/invoice_items
- `npm run db:generate` + `db:migrate` scripts
- Seed script ports `src/features/invoices/constants/mock-data.ts` into DB
- **Commit:** `feat(server): drizzle schema, migrations, seed`

### Stage 2 - invoices read endpoints
- `GET /invoices` with filters, sort, pagination, derived overdue
- `GET /invoices/:id` joins items + client
- zod query parsing via `validate(schema, 'query')` middleware
- **Commit:** `feat(server): invoice read endpoints`

### Stage 3 - invoices write endpoints
- `POST` / `PATCH` / `DELETE` / `mark-paid`
- Transactional writes for items
- ID generator for short codes
- **Commit:** `feat(server): invoice write endpoints`

### Stage 4 - clients endpoints (parallel with 3)
- `GET /clients`, `POST /clients`
- Typeahead search by name/email
- **Commit:** `feat(server): client endpoints`

### Stage 5 - frontend wiring
- Replace `MOCK_INVOICES` import in `use-invoices.ts` with real `fetch`
- Add `useInvoiceMutation` (create/update/markPaid/delete) with optimistic updates
- Move shared zod schemas to `shared/` and re-export from feature
- **Commit:** `feat: wire frontend to server`

### Stage 6 - hardening
- morgan request logging
- 4-arg express error middleware emits `{ error: { code, message, details? } }`
- CORS via `cors()` middleware for dev (frontend dev origin only)
- Vitest + supertest for route tests (in-memory better-sqlite3 DB per test)
- **Commit:** `feat(server): logging, errors, tests`

## Out of Scope (Phase 1)

- Auth/sessions (frontend assumes single user)
- File uploads / PDF generation
- Email sending
- Multi-tenancy
- Real-time / websockets

Flag for phase 2.

## Open Questions

1. Single-user or multi-user MVP? (affects whether to wire auth in stage 6 vs phase 2)
2. Where does the DB file live in prod? Docker volume / managed? (phase 1 = local `data/` file)
3. Do drafts need server-side persistence or can they stay client-only until "send"?
