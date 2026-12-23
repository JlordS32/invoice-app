import type { InvoiceSummary } from "@shared/contract";
import { clientsService, type ClientFilter } from "@/features/clients";
import { invoicesService, type InvoiceFilter } from "@/features/invoices";
import { taxedPayments, type PaymentRange } from "@/features/payments";
import { fromCents } from "@/utils/money";
import { toCsv, type CsvValue } from "./csv";

const yesNo = (value: boolean) => (value ? "yes" : "no");

const INVOICE_COLUMNS = ["Number", "Status", "Issued", "Void", "Client", "Client email", "Description", "Issue date", "Due date", "Paid on", "Currency", "Subtotal", "Discount", "Deductions", "Tax name", "Tax rate", "Tax", "Total", "Billed tax", "Billed", "Paid", "Amount due", "Archived"];

const invoiceRow = (invoice: InvoiceSummary): CsvValue[] => {
	const isDraft = invoice.status === "draft";
	const isBilled = !isDraft && invoice.status !== "void";
	return [
		invoice.number,
		invoice.status,
		yesNo(!isDraft),
		yesNo(invoice.status === "void"),
		invoice.client.name,
		invoice.client.email,
		invoice.description,
		invoice.createdAt,
		invoice.paymentDue,
		invoice.paidOn,
		invoice.currency,
		invoice.subtotal,
		invoice.discountAmount,
		invoice.deductions,
		invoice.taxLabel,
		invoice.taxRate,
		invoice.taxAmount,
		invoice.total,
		isBilled ? invoice.taxAmount : null,
		isBilled ? invoice.total : null,
		invoice.amountPaid,
		isDraft ? null : invoice.amountDue,
		yesNo(invoice.archived),
	];
};

export const invoicesCsv = (filter: InvoiceFilter): string =>
	toCsv([INVOICE_COLUMNS, ...invoicesService.list(filter).data.map(invoiceRow)]);

const CLIENT_COLUMNS = ["Name", "Email", "Phone", "Tax number", "Street", "City", "Postcode", "Country", "Notes", "Invoiced", "Collected", "Outstanding", "Archived"];

export const clientsCsv = (filter: ClientFilter): string =>
	toCsv([
		CLIENT_COLUMNS,
		...clientsService.list(filter).data.map((client): CsvValue[] => [
			client.name,
			client.email,
			client.phone,
			client.taxId,
			client.address.street,
			client.address.city,
			client.address.postCode,
			client.address.country,
			client.notes,
			client.stats.invoiced,
			client.stats.collected,
			client.stats.outstanding,
			yesNo(client.archived),
		]),
	]);

const PAYMENT_COLUMNS = ["Date", "Invoice", "Client", "Amount", "Tax", "Currency", "Method", "Note"];

export const paymentsCsv = (range: PaymentRange): string =>
	toCsv([
		PAYMENT_COLUMNS,
		...taxedPayments(range).map((row): CsvValue[] => [
			row.date,
			row.number,
			row.client,
			fromCents(row.amount),
			fromCents(row.tax),
			row.currency,
			row.method,
			row.note,
		]),
	]);
