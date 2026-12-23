# Decisions

ADR-lite. One short entry per non-obvious choice.

## 1. Express over Hono / Fastify

**Date:** 2026-05-19. **Status:** accepted.

Express was the pick. Familiar ecosystem, huge middleware catalog, fine for a small CRUD app. Cost: slightly more boilerplate vs Hono; types are weaker in places (e.g. `req.params` is `string | string[]` in Express 5 typings - we cast with `String(...)`).

## 2. better-sqlite3 over libsql / node:sqlite

**Date:** 2026-05-19. **Status:** accepted.

First tried `better-sqlite3@11`, which failed to build on Node 25. Briefly switched to `@libsql/client` (prebuilt wasm). Went back, because `better-sqlite3@12` ships Node 25 prebuilts, so we use that. Sync API is a feature: drizzle calls are simpler, no async overhead for a single-process SQLite app.

## 3. Drizzle over Prisma

**Date:** 2026-05-19. **Status:** accepted.

Lighter footprint, no generated client step. Schema is just TS - inferred types come for free. drizzle-kit handles migrations.

## 4. Stored status is `paid | pending | draft`; `overdue` is derived

**Date:** 2026-05-19. **Status:** replaced by 11.

Storing an `overdue` row requires a daily cron + locking around timezone changes. Computing at read is O(1) per row and consistent. The CHECK still allows `overdue` so we have a future escape hatch.

## 5. Money as REAL, not INTEGER cents

**Date:** 2026-05-19. **Status:** replaced by 12.

Floats are good enough for two-decimal AUD invoices in the design data. Swap to INTEGER cents (or use SQLite numeric helpers) when we add tax math, multi-currency, or anything compounding.

## 6. Layered features (routes -> service -> repository)

**Date:** 2026-05-19. **Status:** accepted.

Mirrors the frontend feature-based layout. Forces SQL out of HTTP handlers and lets us swap the DB driver later without touching routes.

## 7. zod schemas live with the feature, not in a shared package

**Date:** 2026-05-19. **Status:** replaced by 13.

Avoids spinning up a monorepo. If the frontend ends up duplicating schemas heavily, the next move is publishing `@invoice-app/schemas` as a workspace package.

## 8. `card-validator` for card validation, no PSP

**Date:** 2026-05-19. **Status:** removed on 2026-12-23. The app records payments, it does not take cards.

Synchronous, no PII stored. Good enough to gate the UI. When we wire real payments, route through Stripe/Braintree directly - the frontend already knows how to call this endpoint, swap the handler.

## 9. No auth in phase 1

**Date:** 2026-05-19. **Status:** replaced by 14.

It is a small application. Adding auth now would block delivery. CORS is restricted to the dev origin; for any public deployment, add auth before opening the firewall.

## 10. `clientId` FK uses `RESTRICT`, not `CASCADE`

**Date:** 2026-05-19. **Status:** accepted.

Deleting a client with invoices is almost always a mistake. Surface it as a 409-equivalent and let the UI prompt the user. `DELETE /clients/:id` returns 409 `client_in_use`.

## 11. Four stored statuses, the rest is worked out

**Date:** 2026-12-23. **Status:** accepted.

`draft`, `pending`, `paid` and `void` are facts, so they are stored. `overdue` and `partial` depend on today and on the payments, so the API works them out in the business time zone.

## 12. Money as whole cents

**Date:** 2026-12-23. **Status:** accepted.

Tax, discounts and part payments add up, and floats lose cents. One module does the sums with integers and rounds half up. Prices with more than two decimals are rejected instead of rounded, so nobody is surprised by a total.

## 13. One package with one contract

**Date:** 2026-12-23. **Status:** accepted.

The app and the API live in one repo and share `shared/contract.ts`. The zod checks stay on the server, next to their feature.

## 14. This computer only, or a password

**Date:** 2026-12-23. **Status:** accepted.

The app is for one business, so there are no accounts. It listens on this computer only. On any other address it refuses to start without `APP_PASSWORD`. Host and origin checks stop other websites from using it through the browser.

## 15. Issued invoices are never deleted

**Date:** 2026-12-23. **Status:** accepted.

An issued number has to stay on record. Drafts have no number and can go. Issued invoices are voided instead, and keep a copy of the client and sender details from that day.

## 16. Save the number, send, then save the invoice

**Date:** 2026-12-23. **Status:** accepted.

Sending a draft also issues it. The API works out how the issued invoice will look, saves its number as used, makes the PDF, sends the email, and only then saves the invoice as issued. So a failed email leaves the draft as it was, and a crash can skip a number but never repeat one.

The number is given back only when the mail server cannot have the message: it could not be reached, refused the sign-in or answered with a refusal, and no other invoice took a number in between. If the connection is lost while the app waits for an answer, the number stays used, even when someone sets the next number back by hand. When the app closes, it finishes a running email first and starts no new ones.

## 17. PDFs come from the print page

**Date:** 2026-12-23. **Status:** accepted.

A browser that is already installed opens the same print page the app shows. That gives one design to look after. Cost: no PDF without Chrome or Edge. The browser gets a token for one invoice that ends after two minutes and only reads.

## 18. Mail settings stay in `.env`

**Date:** 2026-12-23. **Status:** accepted.

The mail password is never in the database, so it is never in a backup or a download.

## 19. Reminders are marked before they are sent

**Date:** 2026-12-23. **Status:** accepted.

If the app stops in the middle, a client might miss one reminder. The other way round, a client could get the same one twice, which is worse. A failed reminder is unmarked and tried again the next day.

## 20. Repeat invoices make drafts

**Date:** 2026-12-23. **Status:** accepted.

Nothing goes to a client without a look first. A date that is today or earlier makes its draft as soon as the repeat invoice is saved. After a long break every missed date gets a draft, because a skipped one is work that is never billed. A limit of 400 at once only guards against a mistyped date: then it makes none and says so. A schedule whose next date does not move forward stops.

## 21. Inline styles are allowed, inline scripts are not

**Date:** 2026-12-23. **Status:** accepted.

The menus and messages in the app add their own style elements, so the content security policy allows inline styles. Scripts can only come from the app itself.

## 22. The client first, then the copies

**Date:** 2026-12-23. **Status:** accepted.

A mail server can accept one address and refuse another in the same message. With one message for everyone, a refused client looked like a sent invoice because the copy to yourself was accepted. So the email goes to the `to` addresses first. If they are all refused, nobody gets anything and the invoice stays as it was. The copies go in a second message with the same content. A refused copy never undoes a sent invoice, but it is recorded in the activity. Reminders work the same way.

## 23. Every change raises a version

**Date:** 2026-12-23. **Status:** accepted.

Two open tabs could overwrite each other, and an old form could set back the next date of a repeat invoice. Each edit now sends the version it started from, and an old one is refused. The check and the change are one transaction. A repeat id and date on each draft, with a unique index, make a second draft for the same date impossible.

## 24. The tax share of a payment

**Date:** 2026-12-23. **Status:** accepted.

For tax on a cash basis, a payment holds the same share of tax as its invoice. The share is the rounded tax of everything received so far, minus the same sum before this payment. So the parts always add up to the whole tax.

## 25. A password before anyone else can get in

**Date:** 2026-12-23. **Status:** accepted.

`ALLOWED_HOSTS` with another name, or a request with a proxy header such as `Forwarded`, `X-Forwarded-`, `X-Real-IP`, `Via` or `CF-Connecting-IP`, means that others may reach the app. Both need `APP_PASSWORD`. Decision 30 covers many wrong passwords.

## 26. Issued is not sent

**Date:** 2026-12-23. **Status:** accepted.

Issuing gives an invoice its number. It does not prove that the client has it. So `sentAt` is filled only when the app emails the invoice or the owner marks it as sent. Reports count issued invoices by their issue date, sent or not. Automatic reminders need `sentAt`, and count from the last time it was sent when that is after the due date. So nobody gets a reminder right after an invoice that was already late.

Sending, reminding and recording a payment also need the version of the invoice, so nobody acts on details that changed in another tab.

## 27. A discount leaves deposits alone

**Date:** 2026-12-23. **Status:** accepted.

A discount is for the work. A deposit is money already received, so a discount must not make it smaller. The discount counts only the lines above zero, then the lines below zero come off in full, then tax is added. Because tax comes last, a deposit is entered as its amount before tax. Saved invoices keep their totals until the lines, the discount or the tax rate change.

## 28. A database from a newer version stops the start

**Date:** 2026-12-23. **Status:** accepted.

An older app could damage records it does not know. It checks the version before it writes anything, and stops with a message.

## 29. A restored file must match exactly

**Date:** 2026-12-23. **Status:** accepted.

A changed table can hide a rule that breaks the app later, such as a check that refuses every payment. So the full definition of each table and index must equal the one that version of the app made. This comes first, because checking a file with SQLite already runs the rules inside it. After the upgrade, the dates, amounts and stored JSON must make sense too. Cost: a database someone changed by hand cannot be restored.

## 30. Sign-ins wait in line after many tries

**Date:** 2026-12-23. **Status:** accepted.

Behind a proxy that passes on `X-Forwarded-For` as it came, one attacker can look like thousands of addresses. A pause for each try did not help, because the tries ran side by side: 5,000 tries took 25 seconds and all were checked. Now they go one at a time after the first 100, and the same 5,000 tries in 20 seconds got 110 passwords checked. That is about 550 in 15 minutes.

A limit for the proxy's own address would lock the owner out with the attacker. So the computer itself and addresses that signed in since the app started skip the line. A new address has to compete with the attacker for a place.

## 31. No debug port for the PDF browser

**Date:** 2026-12-23. **Status:** accepted.

The app talks to the browser through a pipe. With a port, any program on the computer could take over the browser while it held the invoice.

## 32. better-sqlite3 stays on version 12

**Date:** 2026-12-23. **Status:** accepted.

Version 13 makes `npm install` look for Visual Studio on Windows, also when it has a ready-made file. Version 12 downloads one, so nobody needs a compiler. Move to 13 only when the Windows check passes with it.

## 33. One copy for each database

**Date:** 2026-12-23. **Status:** accepted.

Two copies could make the same drafts and emails, and a second start could upgrade or tidy up files the first one was using. So the app takes a lock and the port before it changes anything. The lock is an open SQLite transaction on a small file next to the database. The system ends it when the app stops or crashes, on Windows, macOS and Linux, so there is no old lock file to remove by hand. `npm run demo` takes the same lock.

## 34. A restore replaces the database in one step

**Date:** 2026-12-23. **Status:** accepted.

The old way moved the database aside first, and a crash in between left an empty app. Now the restored file is finished and written to disk first, with the current sign-ins and used numbers in it. Then the database is closed and replaced with one rename, so there is always a whole one. At the start, the app still puts back a database an earlier version left aside.

## 35. Numbers stay used after a restore

**Date:** 2026-12-23. **Status:** accepted.

Clients may already have the invoices that a restore takes away. Using their numbers again would give two invoices the same number. So the restored database remembers every number used before it.

## 36. Totals and billed amounts apart in the export

**Date:** 2026-12-23. **Status:** accepted.

The export lists drafts and void invoices, so adding up `Total` gives too much. Changing `Total` would hide what is on the invoice. `Billed` and `Billed tax` are for adding up, and stay empty where nothing was billed.

## 37. macOS is checked once a week

**Date:** 2026-12-23. **Status:** accepted.

GitHub often had no free Mac, so the check was cancelled before it ran and a good change looked broken. Windows, Linux and the browser are still checked on every change. macOS has its own run every Monday in `.github/workflows/mac.yml`, and can be started by hand from the Actions page. A bug that only shows on macOS can stay unseen for up to a week.
