# Invoice App

An invoicing workspace for freelancers and small studios. Create and track invoices, keep a client directory, see what is overdue, and design the invoice your clients receive.

![Invoices page](docs/images/invoices.webp)

## Features

- **Overview** - overdue invoices, outstanding totals and quick actions
- **Invoices** - search, filter, archive and export, with card, list and compact views
- **Clients** - contact details, lifetime value and invoice history
- **Insights** - revenue and invoice status breakdown
- **Template** - change the colour, layout and fonts of the invoice, with a live preview and PDF export
- Light and dark mode

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui, TanStack Query and Zod.

The API is a separate repo: [invoice-app-backend](https://github.com/JlordS32/invoice-app-backend) (Express, SQLite, Drizzle ORM).

## Run it locally

Start the API first. It runs on http://localhost:8787 and comes with sample data.

```bash
git clone https://github.com/JlordS32/invoice-app-backend
cd invoice-app-backend
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Then, in a second terminal:

```bash
git clone https://github.com/JlordS32/invoice-app
cd invoice-app
npm install
npm run dev
```

Open http://localhost:5173.

## Status

This is a working demo for local use. It has no login yet, so do not host it publicly with real client data. The phone layout is still in progress.

More detail is in [docs](docs/README.md).
