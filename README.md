<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/art/banner-dark.webp">
    <img src="docs/art/banner-light.webp" width="900" alt="Invoice App. Send it. Track it. Get paid.">
  </picture>
</p>

<h3 align="center">Free invoice software for one business, on your own computer.</h3>

<p align="center">
  <a href="https://github.com/JlordS32/invoice-app/actions/workflows/checks.yml"><img src="https://github.com/JlordS32/invoice-app/actions/workflows/checks.yml/badge.svg" alt="Checks"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-7C5DFA?style=flat-square" alt="MIT licence"></a>
  <img src="https://img.shields.io/badge/node-22.12%20or%20newer-1F9D74?style=flat-square" alt="Node 22.12 or newer">
  <img src="https://img.shields.io/badge/accounts-none%20needed-141829?style=flat-square" alt="No accounts needed">
</p>

<p align="center">
  <a href="#start-it">Start it</a> &nbsp;&bull;&nbsp;
  <a href="#what-it-does">What it does</a> &nbsp;&bull;&nbsp;
  <a href="#email-and-pdfs">Email and PDFs</a> &nbsp;&bull;&nbsp;
  <a href="#your-data">Your data</a> &nbsp;&bull;&nbsp;
  <a href="#good-to-know">Good to know</a> &nbsp;&bull;&nbsp;
  <a href="#for-developers">For developers</a>
</p>

<p align="center">
  <img src="docs/images/hero.webp" width="900" alt="The invoice app's overview page, with what is overdue, due soon and collected">
</p>

<p align="center"><sub>Every name and number in these pictures is made up.</sub></p>

Invoice App is a free, open source, self-hosted invoice app for freelancers and small businesses. Make an invoice, send it from your own email, and see who still owes you. There is no subscription and no account. Your records are one file on your computer.

## Start it

You need [Node 22.12 or newer](https://nodejs.org).

```bash
git clone https://github.com/JlordS32/invoice-app
cd invoice-app
npm install
npm run build
npm start
```

Open http://localhost:8787. Choose **Look around with sample data** to try it, or type your business name and start.

## What it does

<table>
  <tr>
    <td width="50%"><img src="docs/images/invoice.webp" alt="One invoice with its payments and history"><br><p align="center"><b>One invoice, start to finish</b><br>Send, remind, take part payments, void</p></td>
    <td width="50%"><img src="docs/images/template.webp" alt="Changing the colour and layout of an invoice template"><br><p align="center"><b>Your own design</b><br>Colour, layout, fonts and logo, with a live preview</p></td>
  </tr>
  <tr>
    <td><img src="docs/images/insights.webp" alt="Invoiced and collected by month"><br><p align="center"><b>Where the money is</b><br>By month, by client and by how late it is</p></td>
    <td><img src="docs/images/dark.webp" alt="The invoice list in dark mode"><br><p align="center"><b>Every invoice, searchable</b><br>Filter, sort, archive and export</p></td>
  </tr>
</table>

- **Exact money.** Discounts, tax and part payments are counted in whole cents. The screen, the PDF and the email always show the same total.
- **Proper invoice numbers.** A draft gets its number when you issue it. A number is never used twice.
- **Records that stay put.** An issued invoice keeps the client and business details from that day.
- **Repeat invoices.** The app prepares the draft on the day. You check it and send it.
- **Reminders.** Send one yourself, or let the app do it 3, 7 and 14 days after the due date.
- **Tax time.** Sales and tax by quarter, by invoice date or by payment date, and CSV files for your accountant.
- **Search from anywhere.** Press <kbd>Ctrl</kbd> <kbd>K</kbd> to find a client or an invoice.

<p align="center">
  <img src="docs/images/phone.webp" width="820" alt="The overview, an invoice and the new invoice form on a phone">
</p>

## Email and PDFs

Without any setup you can make invoices, print them and record payments.

- **PDFs** need Chrome, Edge or Chromium on the same computer. The app finds it.
- **Email** needs a mail account. Copy `.env.example` to `.env`, fill in `SMTP_URL` and `MAIL_FROM`, and restart. The [configuration guide](docs/configuration.md#email) has the steps for Gmail, iCloud and Fastmail.

## Your data

- Everything is in `data/invoice-app.db`. Nothing is sent anywhere except the emails you send.
- The app keeps a copy of the last 14 days it ran. Settings has buttons to download a backup and to restore one.
- Invoices, clients and payments export to CSV.
- Only your own computer can open the app. To use it on your phone, [set a password](docs/configuration.md#password-and-other-computers).

## Good to know

- It is made for one business, with one currency and one tax rate on each invoice.
- Tax goes on top of your prices. It does not do tax-inclusive prices.
- There are no quotes or credit notes. To correct a paid invoice, remove the payment, change it and record the payment again. To ask for a deposit, send it as its own invoice and take it off the final one with **Take off a deposit**.
- It records payments. It does not take card payments or read your bank account.
- The computer has to be on for automatic reminders.
- It is not tax or legal advice. Check what an invoice needs where you live.

## For developers

```bash
npm run dev
```

This runs the app at http://localhost:5173 and the API at http://localhost:8787, and reloads when you change something.

| Command | What it does |
| --- | --- |
| `npm run typecheck` and `npm run lint` | Check the code |
| `npm test` | Run the API and app tests |
| `npm run test:e2e` | Run the main journeys in a real browser |
| `npm run db:generate` | Write a migration after a schema change |

It is built with React 19, Vite, Tailwind CSS 4, shadcn/ui and TanStack Query, on top of Express, SQLite and Drizzle. The code has no comments. The docs explain it:

- [Configuration](docs/configuration.md): email, passwords, backups and reverse proxies
- [API](docs/api.md): every endpoint, rule and error
- [Data model](docs/data-model.md): what is stored and why
- [Decisions](docs/decisions.md): the choices behind it
- [Contributing](CONTRIBUTING.md) and [Changelog](CHANGELOG.md)

Found a security problem? Please [report it privately](SECURITY.md).

## Star history

<a href="https://star-history.com/#JlordS32/invoice-app&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=JlordS32/invoice-app&type=Date&theme=dark">
    <img src="https://api.star-history.com/svg?repos=JlordS32/invoice-app&type=Date" alt="Star history of Invoice App" width="640">
  </picture>
</a>

## Licence

[MIT](LICENSE)
