<p align="center">
  <img src="docs/images/banner.webp" width="860" alt="Invoice App">
</p>

<h3 align="center">Send it. Track it. Get paid.</h3>

<p align="center">An invoicing workspace for freelancers and small studios.</p>

<p align="center">
  <img src="https://img.shields.io/badge/made%20with-React%2019-3f8ef0?style=flat-square" alt="Made with React 19">
  <img src="https://img.shields.io/badge/language-TypeScript-6c5ce7?style=flat-square" alt="Written in TypeScript">
  <img src="https://img.shields.io/badge/status-working%20demo-f08a2c?style=flat-square" alt="Status: working demo">
</p>

<p align="center">
  <a href="#what-you-can-do">What you can do</a> &nbsp;&bull;&nbsp;
  <a href="#run-it">Run it</a> &nbsp;&bull;&nbsp;
  <a href="#before-you-use-it">Before you use it</a> &nbsp;&bull;&nbsp;
  <a href="#built-with">Built with</a> &nbsp;&bull;&nbsp;
  <a href="https://github.com/JlordS32/invoice-app-backend">The API</a>
</p>

<p align="center">
  <img src="docs/images/template.webp" alt="Changing the colour, layout and paper of an invoice and watching the preview follow">
</p>

<p align="center"><sub>Designing the invoice your clients receive. The names and numbers in every picture are sample data.</sub></p>

Create and track invoices, keep a client directory, see what is overdue, and design the invoice your clients receive.

<table>
  <tr>
    <td width="50%"><img src="docs/images/overview.webp" alt="The overview page"><br><p align="center">What needs you today</p></td>
    <td width="50%"><img src="docs/images/invoices.webp" alt="The invoices page"><br><p align="center">Every invoice, searchable</p></td>
  </tr>
  <tr>
    <td><img src="docs/images/clients.webp" alt="The clients page"><br><p align="center">Who owes what</p></td>
    <td><img src="docs/images/detail.webp" alt="One invoice"><br><p align="center">One invoice, start to finish</p></td>
  </tr>
  <tr>
    <td><img src="docs/images/insights.webp" alt="The insights page"><br><p align="center">Where the money comes from</p></td>
    <td><img src="docs/images/dark.webp" alt="The insights page in dark mode"><br><p align="center">And in the dark</p></td>
  </tr>
</table>

## What you can do

| Page | What it is for |
| --- | --- |
| **Overview** | Overdue invoices, outstanding totals and quick actions |
| **Invoices** | Search, filter, archive and export, with card, list and compact views |
| **Clients** | Contact details, lifetime value and invoice history |
| **Insights** | Revenue and invoice status breakdown |
| **Template** | Change the colour, layout and fonts of the invoice, with a live preview and PDF export |

Everything works in light and dark mode.

## Run it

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

## Before you use it

This is a working demo for local use. It has no login yet, so do not host it publicly with real client data. The phone layout is still in progress.

## Built with

| Part | What it uses |
| --- | --- |
| Screens | React 19, TypeScript and Vite |
| Look | Tailwind CSS 4 and shadcn/ui |
| Data | TanStack Query and Zod |
| API | Express, SQLite and Drizzle ORM, in [its own repo](https://github.com/JlordS32/invoice-app-backend) |

## Docs

Planning and design notes are in [docs](docs/README.md).
