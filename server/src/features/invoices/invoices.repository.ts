import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import {
	clients,
	invoiceItems,
	invoices,
	payments,
	type InvoiceInsert,
	type InvoiceItemRow,
	type PaymentRow,
} from "@/db/schema";
import type { ItemRow } from "./invoices.amounts";
import type { InvoiceWithClient } from "./invoices.query";

export interface InvoiceRecord extends InvoiceWithClient {
	items: InvoiceItemRow[];
	payments: PaymentRow[];
}

const nextVersion = sql`${invoices.version} + 1`;

const insertItems = (invoiceId: string, items: ItemRow[]) =>
	db
		.insert(invoiceItems)
		.values(items.map((item) => ({ ...item, invoiceId })))
		.run();

export const invoicesRepository = {
	byId(id: string): InvoiceRecord | undefined {
		const found = db
			.select({ invoice: invoices, client: clients })
			.from(invoices)
			.innerJoin(clients, eq(invoices.clientId, clients.id))
			.where(eq(invoices.id, id))
			.get();
		if (!found) return undefined;
		return {
			...found,
			items: db
				.select()
				.from(invoiceItems)
				.where(eq(invoiceItems.invoiceId, id))
				.orderBy(asc(invoiceItems.position))
				.all(),
			payments: db
				.select()
				.from(payments)
				.where(eq(payments.invoiceId, id))
				.orderBy(asc(payments.date), asc(payments.createdAt), asc(sql`${payments}.rowid`))
				.all(),
		};
	},

	insert(invoice: InvoiceInsert, items: ItemRow[]): void {
		db.insert(invoices).values(invoice).run();
		insertItems(invoice.id, items);
	},

	update(id: string, patch: Partial<InvoiceInsert>): void {
		db.update(invoices)
			.set({ ...patch, version: nextVersion })
			.where(eq(invoices.id, id))
			.run();
	},

	hasRepeat(recurringId: string, recurringDate: string): boolean {
		const row = db
			.select({ id: invoices.id })
			.from(invoices)
			.where(
				and(eq(invoices.recurringId, recurringId), eq(invoices.recurringDate, recurringDate)),
			)
			.get();
		return row !== undefined;
	},

	replaceItems(id: string, items: ItemRow[]): void {
		db.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id)).run();
		insertItems(id, items);
	},

	delete(id: string): void {
		db.delete(invoices).where(eq(invoices.id, id)).run();
	},
};
