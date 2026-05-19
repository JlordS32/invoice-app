# Data Model

SQLite via better-sqlite3. Schema source of truth: [`src/db/schema.ts`](../src/db/schema.ts). Migrations live in `drizzle/`.

Pragmas applied at boot:
- `journal_mode = WAL` (better concurrency)
- `foreign_keys = ON` (without this, FKs are advisory in sqlite)

## Tables

### `clients`

| Column       | Type    | Constraints                         | Notes                          |
|--------------|---------|-------------------------------------|--------------------------------|
| `id`         | TEXT    | PRIMARY KEY                         | `c_` + 10-char short id        |
| `name`       | TEXT    | NOT NULL                            |                                |
| `email`      | TEXT    |                                     | validated as email at API edge |
| `street`     | TEXT    |                                     |                                |
| `city`       | TEXT    |                                     |                                |
| `post_code`  | TEXT    |                                     |                                |
| `country`    | TEXT    |                                     |                                |
| `created_at` | INTEGER | NOT NULL, DEFAULT `unixepoch()*1000`| Unix ms                        |

### `invoices`

| Column             | Type    | Constraints                                                | Notes                              |
|--------------------|---------|------------------------------------------------------------|------------------------------------|
| `id`               | TEXT    | PRIMARY KEY                                                | 2 letters + 4 digits (`RT3080`)    |
| `client_id`        | TEXT    | NOT NULL, FK -> `clients.id` ON DELETE RESTRICT            | Can't delete a client with invoices|
| `description`      | TEXT    | NOT NULL                                                   |                                    |
| `status`           | TEXT    | NOT NULL, CHECK in (`paid`,`pending`,`overdue`,`draft`)    | Stored - never auto-marked overdue |
| `payment_terms`    | INTEGER | NOT NULL                                                   | Days                               |
| `created_at`       | TEXT    | NOT NULL                                                   | ISO `YYYY-MM-DD`                   |
| `payment_due`      | TEXT    | NOT NULL                                                   | ISO `YYYY-MM-DD`                   |
| `sender_street`    | TEXT    |                                                            |                                    |
| `sender_city`      | TEXT    |                                                            |                                    |
| `sender_post_code` | TEXT    |                                                            |                                    |
| `sender_country`   | TEXT    |                                                            |                                    |
| `total`            | REAL    | NOT NULL                                                   | Recomputed server-side on write    |

Indexes: `invoices_client_idx (client_id)`, `invoices_status_idx (status)`, `invoices_due_idx (payment_due)`.

### `invoice_items`

| Column        | Type    | Constraints                                       | Notes                          |
|---------------|---------|---------------------------------------------------|--------------------------------|
| `id`          | INTEGER | PRIMARY KEY AUTOINCREMENT                         |                                |
| `invoice_id`  | TEXT    | NOT NULL, FK -> `invoices.id` ON DELETE CASCADE   | Items die with their invoice   |
| `name`        | TEXT    | NOT NULL                                          |                                |
| `quantity`    | INTEGER | NOT NULL                                          |                                |
| `price`       | REAL    | NOT NULL                                          | Unit price                     |
| `total`       | REAL    | NOT NULL                                          | quantity * price, server-set   |
| `position`    | INTEGER | NOT NULL                                          | Stable sort key                |

Index: `invoice_items_invoice_idx (invoice_id)`.

## Derived state - overdue

`status` in the DB is one of `paid | pending | draft` in practice (the CHECK allows `overdue` but the app never writes it). When responding:

```
returnedStatus = (storedStatus === "pending" && payment_due < today)
                 ? "overdue"
                 : storedStatus
```

Why derive instead of store:
- Storing requires a daily cron and races with timezone/clock skew.
- Read-time derivation is cheap (single string compare) and consistent across clients.
- `mark-paid` only writes `paid`. There's no "un-overdue" transition needed.

## Numeric precision

SQLite REAL is double-precision float. Money is stored in dollars (not cents). On write we round to 2 decimals (`toFixed(2)`). For a production system you'd switch to INTEGER cents or DECIMAL via a JSON1 helper; this is fine for the MVP.

## Relationship diagram

```
clients (1) ─────── (N) invoices (1) ─────── (N) invoice_items
   |                       |                          |
   id  <──── client_id     id  <──── invoice_id       |
```

- Deleting a client with invoices: blocked (RESTRICT).
- Deleting an invoice: items cascade away.

## Adding a column

1. Edit `src/db/schema.ts`.
2. `npm run db:generate -- --name=<descriptive>` -> writes `drizzle/0001_xxx.sql`.
3. Inspect the SQL. Drizzle handles SQLite's lack of `ALTER COLUMN` by table-rename + copy when needed - sanity-check it on a dump first.
4. `npm run db:migrate` locally.
5. Commit schema + migration files together.
