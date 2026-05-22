import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db/client.js";
import { events, type EventInsert, type EventRow } from "@/db/schema.js";
import type { EventListQuery } from "./events.validation.js";

export const eventsRepository = {
	list(q: EventListQuery): { rows: EventRow[]; total: number } {
		const filters = [
			q.type ? eq(events.type, q.type) : undefined,
			q.invoiceId ? eq(events.invoiceId, q.invoiceId) : undefined,
			q.clientId ? eq(events.clientId, q.clientId) : undefined,
		].filter(Boolean);
		const where = filters.length ? and(...filters) : undefined;

		const rows = db
			.select()
			.from(events)
			.where(where)
			.orderBy(desc(events.createdAt))
			.limit(q.limit)
			.offset(q.offset)
			.all();
		const totalRow = db
			.select({ count: sql<number>`count(*)` })
			.from(events)
			.where(where)
			.get();
		return { rows, total: totalRow?.count ?? 0 };
	},

	insert(row: EventInsert): EventRow {
		db.insert(events).values(row).run();
		return db.select().from(events).where(eq(events.id, row.id)).get()!;
	},
};
