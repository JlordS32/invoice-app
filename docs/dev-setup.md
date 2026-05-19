# Dev Setup

## Prereqs

- Node 20+ (tested on 25.2). better-sqlite3 ships prebuilt binaries; no compiler toolchain needed.
- npm 10+

## First time

```bash
git clone <repo>
cd invoice-app-backend
npm install
cp .env.example .env        # optional - defaults are fine for dev
npm run db:migrate          # creates ./data/invoice-app.db, applies migrations
npm run db:seed             # populates 11 invoices + 9 clients from the design mocks
npm run dev                 # tsx watch on src/index.ts
```

You should see `[server] listening on http://localhost:8787 (development)`.

## Daily

| Command              | What it does                                           |
|----------------------|--------------------------------------------------------|
| `npm run dev`        | tsx watch - reloads on file change                     |
| `npm run typecheck`  | `tsc --noEmit`                                         |
| `npm test`           | vitest run (in-memory DB)                              |
| `npm run test:watch` | vitest watch                                           |
| `npm run db:generate`| Generate SQL migration from schema diff                |
| `npm run db:migrate` | Apply pending migrations to the configured DB          |
| `npm run db:seed`    | Wipe + re-seed the dev DB                              |
| `npm run db:studio`  | Drizzle Studio (web UI at https://local.drizzle.studio)|

## Env vars

| Var             | Default                       | Notes                                  |
|-----------------|-------------------------------|----------------------------------------|
| `PORT`          | `8787`                        |                                        |
| `DATABASE_URL`  | `./data/invoice-app.db`       | Use `:memory:` for tests               |
| `NODE_ENV`      | `development`                 | `production` enables `morgan combined` |
| `CORS_ORIGIN`   | `http://localhost:5173`       | Frontend dev origin                    |

All env vars are validated via zod in `src/config/env.ts`. Boot will fail loudly on invalid values.

## Running with the frontend

In a second terminal:

```bash
cd ../invoice-app
npm run dev
```

Vite proxies `/api/*` to `http://localhost:8787` (see `invoice-app/vite.config.ts`). Open `http://localhost:5173` - data is served from this backend.

## Resetting

- Wipe the DB: `rm ./data/invoice-app.db && npm run db:migrate && npm run db:seed`
- Wipe everything: `git clean -fdx` (deletes `node_modules`, `data/`, `dist/`).

## Common issues

- **`Error: SQLITE_CONSTRAINT: FOREIGN KEY constraint failed`** when inserting an invoice -> `clientId` doesn't exist. Seed or POST a client first.
- **TypeScript errors after schema change** -> run `npm run db:generate` to refresh inferred types; restart `tsx watch`.
- **Migration drift** -> check `drizzle/meta/_journal.json` vs your local DB. Easiest reset: delete `./data/invoice-app.db` and re-migrate.
