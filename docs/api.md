# API

Every type is in [`shared/contract.ts`](../shared/contract.ts). The server and the app both use that file, so change it first.

All paths start with `/api/v1`. Bodies are JSON unless the table says otherwise. Money is a number in the business currency with at most two decimals. The server stores whole cents. Calendar days are `YYYY-MM-DD` in the business time zone, and moments are Unix milliseconds.

## Endpoints

| Method and path | Body or query | Reply |
| --- | --- | --- |
| `GET /health` | | `{ status }`, never needs a login |
| `GET /auth/session` | | `SessionInfo`, never needs a login |
| `POST /auth/login` | `{ password }` | `SessionInfo`, sets a cookie |
| `POST /auth/logout` | | 204 |
| `GET /system` | | `SystemInfo` |
| `GET /settings` | | `Settings` |
| `PATCH /settings` | `SettingsPatch` | `Settings` |
| `GET /reports/summary` | `months` (6 or 12) | `ReportSummary` |
| `GET /invoices` | `q`, `status` (repeatable), `clientId`, `from`, `to`, `archived` (true, false, all), `sort` (newest, oldest, amount-desc, amount-asc, due), `limit` (max 1000), `offset` | `Page<InvoiceSummary>` |
| `POST /invoices` | `InvoiceInput` | 201 `InvoiceDetail` |
| `GET /invoices/:id` | | `InvoiceDetail` |
| `PATCH /invoices/:id` | `InvoicePatch` | `InvoiceDetail` |
| `DELETE /invoices/:id` | | 204, drafts only |
| `POST /invoices/:id/issue` | | `InvoiceDetail`, a draft becomes pending |
| `POST /invoices/:id/send` | `EmailInput` | `InvoiceDetail`, emails it and issues a draft |
| `POST /invoices/:id/remind` | `EmailInput` | `InvoiceDetail` |
| `POST /invoices/:id/void` | | `InvoiceDetail` |
| `POST /invoices/:id/duplicate` | | 201 `InvoiceDetail`, a new draft dated today |
| `GET /invoices/:id/pdf` | | `application/pdf` download |
| `POST /invoices/:id/payments` | `PaymentInput` | 201 `InvoiceDetail` |
| `DELETE /invoices/:id/payments/:paymentId` | | `InvoiceDetail` |
| `POST /invoices:batchArchive`, `:batchUnarchive`, `:batchDelete` | `{ ids }`, max 100 | `BatchResult` |
| `GET /clients` | `q`, `archived`, `limit` (max 1000), `offset` | `Page<ClientDto>` |
| `POST /clients` | `ClientInput` | 201 `ClientDto` |
| `GET`, `PATCH`, `DELETE /clients/:id` | `ClientPatch` | `ClientDto`, or 204 for delete |
| `POST /clients:batchArchive`, `:batchUnarchive`, `:batchDelete` | `{ ids }`, max 100 | `BatchResult` |
| `GET /events` | `invoiceId`, `clientId`, `limit` (max 100), `offset` | `Page<EventDto>` |
| `GET /recurring` | | `RecurringDto[]` |
| `POST /recurring` | `RecurringInput` | 201 `RecurringDto` |
| `PATCH /recurring/:id` | part of `RecurringInput` | `RecurringDto` |
| `DELETE /recurring/:id` | | 204 |
| `POST /email/test` | `{ to }` | 204 |
| `GET /export/invoices.csv`, `/export/clients.csv`, `/export/payments.csv` | | `text/csv` download |
| `GET /backup` | | the database as a download |
| `GET /backups` | | `BackupInfo[]`, the automatic daily copies |
| `POST /restore` | the file as `application/octet-stream` | 204 |
| `POST /demo` | | 204, fills an empty workspace with sample data |
| `POST /demo/clear` | | 204, empties a sample workspace |

## Rules

- **Amounts:** each line is `quantity x price`, rounded to the cent. The discount comes off the sum of the lines, then tax is added on top. Quantities can have up to 3 decimals and prices up to 2.
- **Status:** `draft`, `paid` and `void` are stored facts. `overdue`, `partial` and `pending` are worked out when you ask: past due with money owing is `overdue`, some money received is `partial`, the rest is `pending`.
- **Numbers:** a draft has no number. It gets the next one when it is issued. Numbers are never reused.
- **Issued invoices keep a copy** of the client and sender details from that day. Drafts always show the current details.
- **Editing:** drafts can change freely. Issued invoices can change until money is received, but keep their client. Paid, part paid and void invoices return 409 `invoice_locked`. Archiving always works.
- **Deleting:** only drafts. Others return 409 `invoice_not_deletable`, and the hint says to void instead.
- **Voiding:** not possible while payments are recorded.
- **Payments:** more than the amount due returns 400 `payment_too_large`. Removing one reopens the invoice.
- **Setup:** issuing needs a business name in the settings, or returns 409 `setup_incomplete`.
- **Email:** without a mail server, `send`, `remind` and `email/test` return 409 `email_not_configured`. If the mail server refuses, they return 502 `email_failed` and nothing about the invoice changes.
- **PDF:** without Chrome or Edge on the computer, `/pdf` returns 409 `pdf_unavailable`.
- **Currency** cannot change once an invoice has been issued: 409 `currency_locked`.
- **Repeat invoices** only ever make drafts, one for each date that has passed.

- **Email text:** the server fills in the placeholders. `to` and `cc` take several addresses with commas between them.
- **A repeat** dated today or earlier makes its draft at once.

## The report

- `statuses` holds the money still owed for pending, partial and overdue, and the full total for the rest.
- `daily` covers the same months as `monthly`.
- `activeClients` counts clients with an issued invoice in those months. `invoiceCount` counts everything.

## Errors

Every error uses `ApiErrorBody`. Branch on `code`, show `userMessage`, and put `hint` next to it. `validation_error` has `details.issues`, a list of `ApiIssue`.

| Code | When |
| --- | --- |
| `unauthorized`, `wrong_password`, `too_many_attempts` | Signing in |
| `invoice_locked`, `client_locked` | The invoice, or its client, can no longer change |
| `invoice_not_draft`, `invoice_not_payable`, `invoice_not_remindable`, `invoice_not_sendable`, `invoice_not_voidable`, `invoice_not_deletable` | The status does not allow it |
| `invoice_has_payments` | Voiding with payments recorded |
| `invoice_busy` | The invoice is being emailed right now |
| `invoice_too_large` | The total is above the limit |
| `client_in_use` | Deleting a client that has invoices |
| `demo_mode`, `not_demo`, `workspace_not_empty`, `workspace_busy` | Sample data and restore |
| `invalid_backup`, `backup_too_new` | Restoring a file |
| `pdf_unavailable`, `pdf_page_missing`, `pdf_failed` | Making a PDF |
