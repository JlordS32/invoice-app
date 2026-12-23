import { and, desc, eq, inArray, ne, sql, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { countRows } from "@/db/count";
import { events, LEGACY_OVERDUE_EVENT, type EventInsert, type EventRow } from "@/db/schema";

export interface EventFilter {
	invoiceId?: string;
	clientId?: string;
	limit: number;
	offset: number;
}

const where = (filter: EventFilter): SQL | undefined =>
	and(
		ne(events.type, LEGACY_OVERDUE_EVENT),
		filter.invoiceId ? eq(events.invoiceId, filter.invoiceId) : undefined,
		filter.clientId ? eq(events.clientId, filter.clientId) : undefined,
	);

export const eventsRepository = {
	list(filter: EventFilter): { rows: EventRow[]; total: number } {
		const rows = db
			.select()
			.from(events)
			.where(where(filter))
			.orderBy(desc(events.createdAt), desc(sql`rowid`))
			.limit(filter.limit)
			.offset(filter.offset)
			.all();
		return { rows, total: countRows(events, where(filter)) };
	},

	nameInvoice(invoiceId: string, invoiceNumber: string): void {
		db.update(events).set({ invoiceNumber }).where(eq(events.invoiceId, invoiceId)).run();
	},

	latestOf(invoiceId: string, types: EventRow["type"][]): EventRow["type"] | undefined {
		return db
			.select({ type: events.type })
			.from(events)
			.where(and(eq(events.invoiceId, invoiceId), inArray(events.type, types)))
			.orderBy(desc(events.createdAt), desc(sql`rowid`))
			.limit(1)
			.get()?.type;
	},

	insert(row: EventInsert): void {
		db.insert(events).values(row).run();
	},
};
