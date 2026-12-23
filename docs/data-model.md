# Data model

One SQLite file. The tables are defined in `server/src/db/schema/` and the migrations are in `server/drizzle/`.

## Conventions

- Money is whole cents in an integer column. The API turns it into a number with two decimals.
- Days are `YYYY-MM-DD` text in the business time zone. Moments are Unix milliseconds.
- Ids are random text with a prefix: `i_` invoice, `c_` client, `p_` payment, `r_` repeat invoice, `e_` event. Older invoices keep their old id.

## Tables

### clients

Name, email, phone, tax number, notes, address and `archived`. A client with invoices or repeat invoices cannot be deleted.

### invoices

| Column | Notes |
| --- | --- |
| `version` | Starts at 1 and rises with every change. An edit with an old version is refused. |
| `number` | Empty for a draft. Unique. |
| `status` | `draft`, `pending`, `paid` or `void`. The API works out `overdue` and `partial`. |
| `subtotal`, `discount_amount`, `deductions`, `tax_amount`, `total` | Cents. `subtotal` is the sum of the lines above zero, `deductions` what the lines below zero take off, worked out again only when the lines, the discount or the tax rate change. |
| `discount_percent`, `tax_rate` | Percentages with up to 3 decimals. |
| `amount_paid` | The sum of the payments, saved with each payment. |
| `currency`, `tax_label` | Empty for a draft, which uses the settings. Filled when issued. |
| `client_snapshot`, `sender_snapshot` | JSON copies from the day it was issued. Empty for a draft. |
| `sent_at`, `sent_on` | The moment and the day it was first emailed or marked as sent. Empty until then. Invoices from before 0005 keep the moment they were issued. |
| `emailed_at`, `last_reminder_at` | The last time each happened. |
| `reminder_stage` | The largest reminder day already handled. The days count from the latest of the due date, `sent_on` and `emailed_at`. Cleared when the due date changes. |
| `paid_on` | The latest payment date, once nothing is owed. |
| `recurring_id`, `recurring_date` | The repeat invoice and the date that made this draft. Unique together. Empty for others, and for drafts made before 0004. |

### invoice_items

The lines. `quantity` is a decimal with up to 3 places. `price` and `total` are cents and can be below zero. They go when their draft goes.

### payments

Amount in cents, date, method and note. An invoice with payments cannot be deleted or voided.

### recurring

Repeat invoices. `version` works as it does for invoices. `items` is JSON with prices in cents. `anchor_day` remembers the day of the month, so a repeat that starts on 31 January continues on 28 February and 31 March.

### events

What happened, newest last. `invoice_number` and `client_name` are copies, so an event still makes sense after its invoice or client is deleted. Nothing links the ids to the other tables.

### settings

One row for each section of the settings, as JSON. Only changed values are stored, and defaults fill in the rest. `claimed_numbers` holds invoice numbers that were saved for an email but have no invoice, and numbers that were used before a restore, so they are never used again. `unfinished_sends` names the invoice and number of each email on its way. What is left there at the next start was cut off, and becomes an event. The default tax is GST at 10% for AUD, and Tax at 0% for other currencies. While sample data is loaded, `demo` is true and `before_demo` holds the earlier settings.

### sessions

A hash of each sign-in and when it ends. The hash depends on the password, so a new password ends every sign-in.

## Sums

`server/src/utils/money.ts` does every sum in whole numbers:

1. Line: quantity x price, rounded half up to the cent.
2. Subtotal: the sum of the lines above zero.
3. Discount: a percentage of the subtotal, rounded half up.
4. Deductions: the sum of the lines below zero, as a positive amount.
5. Tax: a percentage of subtotal - discount - deductions, rounded half up.
6. Total: subtotal - discount - deductions + tax.

Lines below zero round the same way as lines above it. They come off in full, after the discount and before the tax. So enter a deposit as its amount before tax. With 10% tax, a client who paid 110 gets a line of -100. The subtotal minus the discount and the deductions cannot be below zero.

The total of a repeat invoice is worked out each time it is shown.

An invoice can be at most 1,000,000,000.00.

An invoice with a total of zero counts as paid when it is issued.

## Reports

- Invoiced and tax use the issue date and the full amount. Drafts and void invoices never count. Archived ones do.
- Collected uses the payment dates.
- Amounts by status are what is still owed for pending, part paid and overdue invoices, and the total for the others. So those three add up to the outstanding amount.
- Days to pay runs from the issue date on the invoice to the day it was fully paid.
- The tax share of a payment is the tax of everything received so far, rounded, minus the same sum before that payment. All shares of a paid invoice add up to its tax. An invoice with a total of zero has no share.
- Paid on time is the share of paid invoices whose last payment was on or before the due date.
- Active clients have at least one issued invoice in the months shown.
- `daily` covers the same months as `monthly`, up to today.

## Upgrade from the first version

`0003_workspace.sql` upgrades a database from the separate API project. The app copies the file first.

- Amounts become cents. Stored totals are kept as they were, with a tax rate of 0.
- A stored `overdue` becomes `pending`. Issued invoices get their old id as number.
- Each paid invoice gets one payment, dated by its `payment_received` event. Without that event it gets the due date, or today if the due date is still to come. Paid invoices with a zero total get no payment.
- The client copy is filled from the client. The old version never stored a sender name, so those invoices show the business name from the settings with the address that was stored.
- `invoice_sent` events become `invoice_issued`. `invoice_overdue` events stay in the table, but the API does not list them because overdue is worked out.

## Upgrade to versions

`0004_versions.sql` adds `version` to invoices and repeat invoices, starting at 1, and the two columns that tie a draft to its repeat invoice. Nothing else changes.

## Upgrade to sent and issued

`0005_sent.sql` adds the event type `invoice_marked_sent`. Invoices keep their `sent_at` and their totals. A workspace with a business section also gets its tax name and rate written down where they were still the defaults, because the defaults now depend on the currency.

## Upgrade to deductions

`0006_deductions.sql` adds `deductions` to invoices, filled from the lines below zero, and adds the same amount to `subtotal`. Totals, tax and discounts stay as they were.

## Files next to the database

- `invoice-app.db.lock` stays empty. The running app holds a lock on it, so a second copy cannot start. The lock ends with the app, also after a crash. The file itself may stay.
- `invoice-app.db-wal` and `invoice-app.db-shm` belong to SQLite while the app runs.
- `tmp-` with 43 random characters and `.db` is a copy in progress. The next start removes what is left of one, and nothing else.
