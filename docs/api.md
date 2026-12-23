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
| `POST /invoices/:id/issue` | `VersionInput` | `InvoiceDetail`, a draft gets its number and becomes pending, but is not marked as sent |
| `POST /invoices/:id/mark-sent` | `VersionInput` | `InvoiceDetail`, you sent it yourself. Issues a draft first. After an edit it records that you sent the new version |
| `POST /invoices/:id/send` | `EmailInput` | `EmailResult`, emails it and issues a draft |
| `POST /invoices/:id/remind` | `EmailInput` | `EmailResult` |
| `POST /invoices/:id/void` | `VersionInput` | `InvoiceDetail` |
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
| `PATCH /recurring/:id` | `RecurringPatch` | `RecurringDto` |
| `DELETE /recurring/:id` | | 204 |
| `POST /email/test` | `{ to }` | 204 |
| `GET /export/invoices.csv`, `/export/clients.csv`, `/export/payments.csv` | the filters of the matching list; payments take `from` and `to` | `text/csv` download |
| `GET /backup` | | the database as a download |
| `GET /backups` | | `BackupInfo[]`, the automatic daily copies |
| `POST /restore` | the file as `application/octet-stream` | 204 |
| `POST /demo` | | 204, fills an empty workspace with sample data |
| `POST /demo/clear` | | 204, empties a sample workspace |

## Rules

- **Amounts:** each line is `quantity x price`, rounded to the cent. The discount comes off the sum of the lines above zero. Lines below zero, such as a deposit, come off after that in full. Then tax is added on top. `subtotal` is the sum of the lines above zero and `deductions` the amount the others take off, so subtotal - discount - deductions + tax is the total. Quantities can have up to 3 decimals and prices up to 2.
- **Lines below zero** are allowed, such as "Less deposit already paid". The amount before tax can't be below zero, or it returns 400 `invoice_below_zero`.
- **Two people, one invoice:** every change to an invoice or a repeat raises its `version`. A `PATCH`, `issue`, `mark-sent`, `send`, `remind`, `void` or new payment must send the version it started from. When that is old, it returns 409 `invoice_changed` or `recurring_changed` and changes nothing.
- **Status:** `draft`, `paid` and `void` are stored facts. `overdue`, `partial` and `pending` are worked out when you ask: past due with money owing is `overdue`, some money received is `partial`, the rest is `pending`.
- **Numbers:** a draft has no number. It gets the next one when it is issued. Numbers are never reused, also not after a restore: the numbers used before it stay taken, and `nextNumber` goes on after the highest one with the restored prefix. Sample data does not count. A number is saved before its email leaves, so a crash can skip a number but never repeat one. After a crash during any email, the next start adds an `email_failed` event to the invoice, because the email may have arrived.
- **Issued invoices keep a copy** of the client and sender details from that day. Drafts always show the current details.
- **Issued is not sent:** `sentAt` stays empty until the invoice is emailed or marked as sent. `markSent` on a new invoice issues it and marks it as sent. Marking an invoice that already counts as sent changes nothing.
- **Events of a sent invoice:** emailing a draft adds only `invoice_emailed`. Marking a draft as sent adds `invoice_issued` and `invoice_marked_sent`.
- **Saved totals** are worked out again only when the lines, the discount or the tax rate change.
- **Automatic reminders** only go out for invoices with a `sentAt`.
- **Client email:** `client.email` is the copy from the issue day. `clientEmail` is the current one, and is where to send.
- **Sending again:** any issued invoice that isn't void can be emailed, also a paid one.
- **Editing:** drafts can change freely. Issued invoices can change until money is received, but keep their client. Paid, part paid and void invoices return 409 `invoice_locked`. Archiving always works.
- **Deleting:** only drafts. Others return 409 `invoice_not_deletable`, and the hint says to void instead.
- **Voiding:** not possible while payments are recorded.
- **Payment terms:** a `PATCH` with `paymentTerms` and no `paymentDue` moves the due date to the issue date plus the terms. A new `createdAt` without `paymentDue` moves it too, and keeps the terms.
- **Unknown fields** in a body are refused with `validation_error`, when adding and when changing.
- **A changed client** also raises the `version` of its drafts, because drafts show the current details.
- **Payments:** more than the amount due returns 400 `payment_too_large`. Removing one reopens the invoice.
- **Setup:** issuing needs a business name in the settings, or returns 409 `setup_incomplete`.
- **Email:** without a mail server, `send`, `remind` and `email/test` return 409 `email_not_configured`. If the mail server refuses, they return 502 `email_failed` and nothing about the invoice changes. If the connection is lost before the server answers, the hint says the email may still have arrived, and its number is not used again.
- **Refused addresses:** the email counts as sent when the server accepts at least one `to` address. The `cc` addresses and the copy to yourself go out after that. Each address that is refused gets an `email_failed` event with a message such as `Not delivered to boss@example.com.`, and the reply is still 200. `refused` in the reply lists these addresses.
- **PDF:** without Chrome or Edge on the computer, `/pdf` returns 409 `pdf_unavailable`.
- **Currency** cannot change once an invoice has been issued: 409 `currency_locked`.
- **Repeat invoices** only ever make drafts, one for each date that has passed, also after a long break. A date never has two drafts of the same repeat. More than 400 at once returns 400 `too_many_repeats` and makes none. When the hourly job meets that limit, it makes none and writes the reason to the log.
- **Search** ignores upper and lower case, also in letters with accents. In the invoices, a number such as `1234.5` or `$1,234` also finds totals that start with it.
- **Restore** takes a file of at most 100 MB. More returns 413 `too_large`. While another program has the database open it returns 409 `workspace_busy` and changes nothing.
- **Exports** hold every match, so `limit` and `offset` do nothing. Invoices come oldest first unless `sort` says otherwise. `Issued` and `Void` tell drafts and void invoices apart. `Subtotal`, `Discount`, `Deductions`, `Tax` and `Total` hold what is on each invoice, whatever its status. To add up income, use `Billed` and `Billed tax`: they repeat the total and the tax, and are empty for drafts and void invoices. `Amount due` is empty for a draft. `Tax` in the payments is the tax share of each payment.
- **Email text:** the server fills in the placeholders. `to` and `cc` take several addresses with commas between them.
- **A repeat** dated today or earlier makes its draft at once.

## The report

- `statuses` holds the money still owed for pending, partial and overdue, and the full total for the rest.
- `daily` covers the same months as `monthly`.
- `quarters` holds the current calendar quarter and the seven before it, newest first. `invoicedTax` counts tax by invoice date. `collectedTax` counts the tax share of each payment by payment date.
- `averageDaysToPay` counts from the invoice date to the day it was fully paid.
- `activeClients` counts clients with an issued invoice in those months. `invoiceCount` counts everything.

## Errors

Every error uses `ApiErrorBody`. While the app is still starting, every request gets an empty 503. Branch on `code`, show `userMessage`, and put `hint` next to it. `validation_error` has `details.issues`, a list of `ApiIssue`.

| Code | When |
| --- | --- |
| `unauthorized`, `wrong_password`, `too_many_attempts` | Signing in |
| `invoice_locked`, `client_locked` | The invoice, or its client, can no longer change |
| `invoice_not_draft`, `invoice_not_payable`, `invoice_not_remindable`, `invoice_not_sendable`, `invoice_not_voidable`, `invoice_not_deletable` | The status does not allow it |
| `invoice_has_payments` | Voiding with payments recorded |
| `invoice_busy` | The invoice is being emailed right now |
| `invoice_too_large` | The total is above the limit |
| `too_many_repeats` | A repeat invoice would make more than 400 drafts at once |
| `invoice_below_zero` | The lines, after the discount, add up to less than zero |
| `invoice_changed`, `recurring_changed` | The `version` is old. Reload, then change it again |
| `client_in_use` | Deleting a client that has invoices |
| `demo_mode`, `not_demo`, `workspace_not_empty`, `workspace_busy` | Sample data and restore |
| `invalid_backup`, `backup_too_new` | Restoring a file |
| `host_not_allowed`, `cross_site` | The address is not allowed, or another website or another port asked |
| `proxy_needs_password` | A request came through a proxy and `APP_PASSWORD` is not set |
| `email_not_configured`, `email_failed` | Sending email |
| `stopping` | The app is closing, so no new email starts |
| `pdf_unavailable`, `pdf_page_missing`, `pdf_failed` | Making a PDF |
