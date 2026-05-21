import {
	and,
	asc,
	desc,
	eq,
	gte,
	inArray,
	like,
	lte,
	or,
	sql,
} from "drizzle-orm";
import { db } from "@/db/client.js";
import {
	clients,
	invoiceItems,
	invoices,
	type InvoiceInsert,
	type InvoiceItemInsert,
	type InvoiceItemRow,
	type InvoiceRow,
} from "@/db/schema.js";
import type { InvoiceListQuery } from "./schemas.js";

export interface InvoiceWithRelations {
	invoice: InvoiceRow;
	client: typeof clients.$inferSelect;
	items: InvoiceItemRow[];
}

const sortMap = {
	newest: desc(invoices.createdAt),
	oldest: asc(invoices.createdAt),
	"amount-desc": desc(invoices.total),
	"amount-asc": asc(invoices.total),
	due: asc(invoices.paymentDue),
} as const;

export const invoicesRepository = {
	list(q: InvoiceListQuery) {
		const where = [
			q.q
				? or(
						like(invoices.id, `%${q.q}%`),
						like(invoices.description, `%${q.q}%`),
					)
				: undefined,
			q.status?.length ? inArray(invoices.status, q.status) : undefined,
			q.from ? gte(invoices.createdAt, q.from) : undefined,
			q.to ? lte(invoices.createdAt, q.to) : undefined,
			q.archived !== undefined
				? eq(invoices.archived, q.archived)
				: undefined,
		].filter(Boolean);

		const rows = db
			.select({ invoice: invoices, client: clients })
			.from(invoices)
			.innerJoin(clients, eq(invoices.clientId, clients.id))
			.where(where.length ? and(...where) : undefined)
			.orderBy(sortMap[q.sort])
			.limit(q.limit)
			.offset(q.offset)
			.all();

		const totalRow = db
			.select({ count: sql<number>`count(*)` })
			.from(invoices)
			.where(where.length ? and(...where) : undefined)
			.get();

		return { rows, total: totalRow?.count ?? 0 };
	},

	byId(id: string): InvoiceWithRelations | undefined {
		const row = db
			.select({ invoice: invoices, client: clients })
			.from(invoices)
			.innerJoin(clients, eq(invoices.clientId, clients.id))
			.where(eq(invoices.id, id))
			.get();
		if (!row) return undefined;
		const items = db
			.select()
			.from(invoiceItems)
			.where(eq(invoiceItems.invoiceId, id))
			.orderBy(asc(invoiceItems.position))
			.all();
		return { invoice: row.invoice, client: row.client, items };
	},

	insertWithItems(
		invoice: InvoiceInsert,
		items: Omit<InvoiceItemInsert, "invoiceId">[],
	) {
		db.transaction((tx) => {
			tx.insert(invoices).values(invoice).run();
			for (const it of items) {
				tx.insert(invoiceItems)
					.values({ ...it, invoiceId: invoice.id })
					.run();
			}
		});
		return this.byId(invoice.id)!;
	},

	update(id: string, patch: Partial<InvoiceInsert>) {
		if (Object.keys(patch).length > 0) {
			db.update(invoices).set(patch).where(eq(invoices.id, id)).run();
		}
		return this.byId(id);
	},

	replaceItems(
		invoiceId: string,
		items: Omit<InvoiceItemInsert, "invoiceId">[],
	) {
		db.transaction((tx) => {
			tx.delete(invoiceItems)
				.where(eq(invoiceItems.invoiceId, invoiceId))
				.run();
			for (const it of items) {
				tx.insert(invoiceItems)
					.values({ ...it, invoiceId })
					.run();
			}
		});
	},

	delete(id: string): boolean {
		const result = db.delete(invoices).where(eq(invoices.id, id)).run();
		return result.changes > 0;
	},

	existingIds(ids: string[]): Set<string> {
		if (ids.length === 0) return new Set();
		const rows = db
			.select({ id: invoices.id })
			.from(invoices)
			.where(inArray(invoices.id, ids))
			.all();
		return new Set(rows.map((r) => r.id));
	},

	setArchivedMany(ids: string[], archived: boolean): void {
		if (ids.length === 0) return;
		db.update(invoices)
			.set({ archived })
			.where(inArray(invoices.id, ids))
			.run();
	},

	deleteMany(ids: string[]): void {
		if (ids.length === 0) return;
		db.delete(invoices).where(inArray(invoices.id, ids)).run();
	},
};
