# Decisions

ADR-lite. One short entry per non-obvious choice.

## 1. Express over Hono / Fastify

**Date:** 2026-05-19. **Status:** accepted.

User picked Express. Familiar ecosystem, huge middleware catalog, fine for a small CRUD app. Cost: slightly more boilerplate vs Hono; types are weaker in places (e.g. `req.params` is `string | string[]` in Express 5 typings - we cast with `String(...)`).

## 2. better-sqlite3 over libsql / node:sqlite

**Date:** 2026-05-19. **Status:** accepted.

First tried `better-sqlite3@11`, which failed to build on Node 25. Briefly switched to `@libsql/client` (prebuilt wasm). User asked to revert - `better-sqlite3@12` ships Node 25 prebuilts, so we use that. Sync API is a feature: drizzle calls are simpler, no async overhead for a single-process SQLite app.

## 3. Drizzle over Prisma

**Date:** 2026-05-19. **Status:** accepted.

Lighter footprint, no generated client step. Schema is just TS - inferred types come for free. drizzle-kit handles migrations.

## 4. Stored status is `paid | pending | draft`; `overdue` is derived

**Date:** 2026-05-19. **Status:** accepted.

Storing an `overdue` row requires a daily cron + locking around timezone changes. Computing at read is O(1) per row and consistent. The CHECK still allows `overdue` so we have a future escape hatch.

## 5. Money as REAL, not INTEGER cents

**Date:** 2026-05-19. **Status:** accepted for MVP.

Floats are good enough for two-decimal AUD invoices in the design data. Swap to INTEGER cents (or use SQLite numeric helpers) when we add tax math, multi-currency, or anything compounding.

## 6. Layered features (routes -> service -> repository)

**Date:** 2026-05-19. **Status:** accepted.

Mirrors the frontend feature-based layout. Forces SQL out of HTTP handlers and lets us swap the DB driver later without touching routes.

## 7. zod schemas live with the feature, not in a shared package

**Date:** 2026-05-19. **Status:** accepted for now.

Avoids spinning up a monorepo. If the frontend ends up duplicating schemas heavily, the next move is publishing `@invoice-app/schemas` as a workspace package.

## 8. `card-validator` for card validation, no PSP

**Date:** 2026-05-19. **Status:** accepted.

Synchronous, no PII stored. Good enough to gate the UI. When we wire real payments, route through Stripe/Braintree directly - the frontend already knows how to call this endpoint, swap the handler.

## 9. No auth in phase 1

**Date:** 2026-05-19. **Status:** accepted.

User stated "small application". Adding auth now would block delivery. CORS is restricted to the dev origin; for any public deployment, add auth before opening the firewall.

## 10. `clientId` FK uses `RESTRICT`, not `CASCADE`

**Date:** 2026-05-19. **Status:** accepted.

Deleting a client with invoices is almost always a mistake. Surface it as a 409-equivalent and let the UI prompt the user. (Not yet exposed - `DELETE /clients/:id` is intentionally unimplemented.)
