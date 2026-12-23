import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import {
	clients,
	invoices,
	payments,
	type InvoiceRow,
	type PaymentInsert,
	type PaymentRow,
} from "@/db/schema";

export interface PaymentRecord extends Pick<PaymentRow, "date" | "amount" | "method" | "note"> {
	invoiceId: string;
	invoiceTax: number;
	invoiceTotal: number;
	number: InvoiceRow["number"];
	client: string;
	currency: InvoiceRow["currency"];
}

export const paymentsRepository = {
	insert(row: PaymentInsert): void {
		db.insert(payments).values(row).run();
	},

	delete(id: string): void {
		db.delete(payments).where(eq(payments.id, id)).run();
	},
};

export const paymentRows = (): PaymentRecord[] =>
	db
		.select({
			date: payments.date,
			invoiceId: invoices.id,
			invoiceTax: invoices.taxAmount,
			invoiceTotal: invoices.total,
			number: invoices.number,
			client: sql<string>`coalesce(json_extract(${invoices.clientSnapshot}, '$.name'), ${clients.name})`,
			amount: payments.amount,
			currency: invoices.currency,
			method: payments.method,
			note: payments.note,
		})
		.from(payments)
		.innerJoin(invoices, eq(payments.invoiceId, invoices.id))
		.innerJoin(clients, eq(invoices.clientId, clients.id))
		.orderBy(asc(payments.date), asc(payments.createdAt), asc(sql`${payments}.rowid`))
		.all();
