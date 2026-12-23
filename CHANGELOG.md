# Changelog

## Unreleased

- macOS is checked once a week instead of on every change

## 0.9.0

The first version meant for other people. The app and its API are now one project that starts with one command.

### Added

- Invoices with discount, tax, part payments, void, duplicate and one-time numbers
- Real email with the PDF attached, plus reminders by hand or automatic
- PDFs that run over as many pages as they need, in your own design
- Repeat invoices that prepare drafts for you
- Insights: income by month, who pays, and how late money is
- Sales and tax by calendar quarter, by invoice date or by payment date
- Lines below zero, such as a deposit already paid
- New clients straight from the invoice form
- A live preview of the paper on every invoice
- Search from anywhere, CSV exports that follow your filters, daily backups and one-click restore
- An optional password for opening the app from other devices
- Sample data to look around with
- Works on phones, in light and dark

### Changed

- Money is stored as whole cents
- Issued invoices keep the client and business details from the day they were issued
- Paid and part paid invoices can no longer be edited. The page explains how to correct one
- An invoice is only called sent once you emailed it or say you sent it
- A discount leaves a deposit line alone
- Tax name, tax rate and paper size follow your currency
- Only one copy of the app can use a database at a time
- A repeat invoice makes a draft for every date you missed
- Two open tabs can't overwrite each other's changes
- A number is saved before its email leaves, so a crash or a restore can't use it twice
- An email your client's mail server refuses counts as failed
- Opening the app to other computers or through a proxy needs a password
- The API moved here from the invoice-app-backend repository
