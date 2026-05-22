# invoice-app-backend — Coding Preferences

## Stack

Node 20+ + Express 4 + TypeScript + better-sqlite3 + Drizzle ORM + zod.
Companion to `invoice-app` frontend (React + Vite). Frontend calls `/api/v1/*`.

## Module Rules

- **Layer separation.** Routes → services → db. Routes own HTTP shape; services own business logic; db owns persistence. No SQL in routes.
- **Promote shared logic.** Anything used in 2+ routes/services gets lifted (`utils/` or feature `utils/`). No copy-paste.
- **No GOD files.** Hard cap: 200 LOC per file. At 200, split into smaller modular pieces immediately.

## Architecture - Feature-Based

Organize by domain feature, not technical type. Cross-cutting infra (middlewares, db client, config) sits at top level. Feature files are prefixed with the feature name so no two files across features share the same basename.

```
src/
├── app.ts                              # buildApp() factory
├── server.ts                           # boot + listen
├── config/                             # env, constants
├── db/                                 # drizzle client, schema, migrate, seed
├── middlewares/                        # cross-cutting (error-handler, validate, logger)
├── utils/                              # generic helpers (id gen, date)
├── features/
│   └── invoices/
│       ├── invoices.routes.ts          # express.Router(): HTTP layer
│       ├── invoices.service.ts         # business logic
│       ├── invoices.repository.ts      # drizzle queries
│       ├── invoices.validation.ts      # zod input/output schemas
│       └── index.ts                    # public API barrel (router export)
└── routes/                             # health/util routers only
```

Outside a feature, only import from its `index.ts`.

## Code Quality

- **Self-documenting first.** Clear names > comments. Skip comments when code reads plainly.
- **Comment the WHY for convoluted logic.** Non-obvious algorithms, workarounds, business rules → comment the reason, not the mechanics.
- **No magic values.** Extract to constants files grouped by domain.
- **Strict TypeScript.** No `any`. Prefer interfaces/types at module boundaries.
- **zod at the edges.** Validate every external input (req body/query/params, env vars).
- **HttpError for control flow.** Throw `new HttpError(status, code, msg)` from services; error middlewares format the envelope.

## Punctuation

- Use `-` (hyphen). Never em dashes.

## Workflow

- Prefer editing existing files over creating new ones.
- Don't create README/docs unless asked.
- Run `npm run typecheck` before claiming done. Hit the route with curl or a test before declaring it working.

## Big Tasks - Parallel Agent Delegation

- Break complex work into independent chunks.
- Delegate chunks to subagents and run them **in parallel** (single message, multiple Agent calls). Never sequentially when work is independent.
- After each completed chunk, write a git commit (Conventional Commits style, short subject, body only when "why" is non-obvious).
