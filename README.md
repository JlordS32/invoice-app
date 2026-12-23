<p align="center">
  <img src="docs/images/banner.webp" width="860" alt="Invoice App API">
</p>

<h3 align="center">The engine behind Invoice App.</h3>

<p align="center">A small REST API for invoices, clients and payments, with its database in one file.</p>

<p align="center">
  <img src="https://img.shields.io/badge/made%20with-Express%20and%20TypeScript-3f8ef0?style=flat-square" alt="Made with Express and TypeScript">
  <img src="https://img.shields.io/badge/database-SQLite-6c5ce7?style=flat-square" alt="Database: SQLite">
  <img src="https://img.shields.io/badge/Node-20%2B-2a8f4f?style=flat-square" alt="Node 20 or newer">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> &nbsp;&bull;&nbsp;
  <a href="#endpoints">Endpoints</a> &nbsp;&bull;&nbsp;
  <a href="#project-layout">Layout</a> &nbsp;&bull;&nbsp;
  <a href="#docs">Docs</a> &nbsp;&bull;&nbsp;
  <a href="https://github.com/JlordS32/invoice-app">The app</a>
</p>

<p align="center">
  <a href="https://github.com/JlordS32/invoice-app"><img src="https://raw.githubusercontent.com/JlordS32/invoice-app/main/docs/images/invoices.webp" width="720" alt="Invoice App showing invoices served by this API"></a>
</p>

<p align="center"><sub><a href="https://github.com/JlordS32/invoice-app">Invoice App</a> running on this API, with sample data.</sub></p>

Ask for an invoice and you get everything needed to draw it:

```sh
curl http://localhost:8787/api/v1/invoices/RT3080
```

```json
{
  "id": "RT3080",
  "status": "paid",
  "description": "Re-branding",
  "paymentDue": "2026-05-22",
  "total": 1800.9,
  "client": { "name": "Jensen Huang" },
  "items": [{ "name": "Brand Guidelines", "quantity": 1, "price": 1800.9, "total": 1800.9 }]
}
```

<p align="center"><sub>Shortened. The full reply also has addresses, payment terms and dates.</sub></p>

## What it takes care of

| | |
| --- | --- |
| **Overdue** | Worked out when you ask, so it is never out of date |
| **Totals** | Added up on the server, not taken from the browser |
| **Clients** | A client with invoices cannot be deleted by accident |
| **Bad input** | Every request is checked before it reaches the database |

## Quick start

You need Node.js 20 or newer.

```bash
git clone https://github.com/JlordS32/invoice-app-backend
cd invoice-app-backend
npm install
npm run db:migrate          # creates ./data/invoice-app.db
npm run db:seed             # 11 invoices + 9 clients of sample data
npm run dev                 # http://localhost:8787
```

Check that it is up with `curl http://localhost:8787/api/v1/health`. Then start [Invoice App](https://github.com/JlordS32/invoice-app#run-it), which sends its `/api` requests here.

There is no login yet, so keep it on your own computer.

## Endpoints

All of them start with `/api/v1`. The [API reference](docs/api.md) has every field and error code.

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/health` | Says it is running |
| `GET` `POST` | `/invoices` | List or create invoices |
| `GET` `PATCH` `DELETE` | `/invoices/:id` | Read, change or delete one |
| `POST` | `/invoices/:id/mark-paid` | Mark one as paid |
| `GET` `POST` | `/clients` | List or create clients |
| `GET` `PATCH` `DELETE` | `/clients/:id` | Read, change or delete one |
| `POST` | `/invoices:batchArchive`, `:batchUnarchive`, `:batchDelete` | Many at once. The same three work on `/clients` |
| `POST` | `/payments/validate-card` | Check a card number |
| `GET` `POST` | `/events` | Read or add activity |

## Scripts

| Command               | Purpose                                       |
| --------------------- | --------------------------------------------- |
| `npm run dev`         | `tsx watch` reload server                     |
| `npm run build`       | Compile TS to `dist/`                         |
| `npm start`           | Run the compiled `dist/server.js`              |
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

Each feature keeps its own routes, rules and queries together. Outside a feature, only import from its `index.ts`.

```
src/
├── app.ts                          # buildApp() factory
├── server.ts                       # boot + listen
├── config/                         # environment
├── db/                             # client, schema, migrate, seed
├── middlewares/                    # errors, validation, batch guard
├── utils/                          # ids, errors, overdue, addresses
├── routes/                         # health
└── features/
    ├── clients/
    ├── events/
    ├── invoices/
    └── payments/
        ├── payments.routes.ts      # HTTP layer
        ├── payments.service.ts     # business logic
        ├── payments.validation.ts  # zod schemas
        └── index.ts                # what the rest of the app may use
```

Features that store something also have a `.repository.ts` with the Drizzle queries. Routes call services, services call the database, and there is no SQL in routes.

## Tests

```bash
npm test
```

The tests run against an in-memory SQLite database and call the app directly, without opening a port.

## Docs

| File | What is in it |
| --- | --- |
| [api.md](docs/api.md) | Every endpoint, field and error code |
| [architecture.md](docs/architecture.md) | Layers, request flow and design decisions |
| [data-model.md](docs/data-model.md) | Tables, relationships and indexes |
| [dev-setup.md](docs/dev-setup.md) | Setup, daily workflow and troubleshooting |
| [decisions.md](docs/decisions.md) | Why it is built this way |
| [handover.md](docs/handover.md) | Status and where to pick up |
| [frontend-handover.md](docs/frontend-handover.md) | Notes for the app that uses it |

## Licence

Private. Not for redistribution.
