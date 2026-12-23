import type { ClientFilter } from "@/features/clients";
import { clientsService } from "@/features/clients";
import { invoicesService } from "@/features/invoices";
import { paymentRows } from "@/features/payments";
import { fromCents } from "@/utils/money";
import { toCsv, type CsvValue } from "./csv";

const EVERYTHING: ClientFilter = {
	q: undefined,
	archived: undefined,
	limit: Number.MAX_SAFE_INTEGER,
	offset: 0,
};

const yesNo = (value: boolean) => (value ? "yes" : "no");

const INVOICE_COLUMNS = ["Number", "Status", "Client", "Client email", "Description", "Issue date", "Due date", "Paid on", "Currency", "Subtotal", "Discount", "Tax name", "Tax rate", "Tax", "Total", "Paid", "Amount due", "Archived"];

export const invoicesCsv = (): string =>
	toCsv([
		INVOICE_COLUMNS,
		...invoicesService
			.list({ ...EVERYTHING, sort: "oldest" })
			.data.map((invoice): CsvValue[] => [
				invoice.number,
				invoice.status,
				invoice.client.name,
				invoice.client.email,
				invoice.description,
				invoice.createdAt,
				invoice.paymentDue,
				invoice.paidOn,
				invoice.currency,
				invoice.subtotal,
				invoice.discountAmount,
				invoice.taxLabel,
				invoice.taxRate,
				invoice.taxAmount,
				invoice.total,
				invoice.amountPaid,
				invoice.amountDue,
				yesNo(invoice.archived),
			]),
	]);

const CLIENT_COLUMNS = ["Name", "Email", "Phone", "Tax number", "Street", "City", "Postcode", "Country", "Notes", "Invoiced", "Collected", "Outstanding", "Archived"];

export const clientsCsv = (): string =>
	toCsv([
		CLIENT_COLUMNS,
		...clientsService.list(EVERYTHING).data.map((client): CsvValue[] => [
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

const PAYMENT_COLUMNS = ["Date", "Invoice", "Client", "Amount", "Currency", "Method", "Note"];

export const paymentsCsv = (): string =>
	toCsv([
		PAYMENT_COLUMNS,
		...paymentRows().map((row): CsvValue[] => [
			row.date,
			row.number,
			row.client,
			fromCents(row.amount),
			row.currency,
			row.method,
			row.note,
		]),
	]);
