import { desc, eq } from "drizzle-orm";
import { db } from "@/db/client.js";
import { events, type EventInsert, type EventRow } from "@/db/schema.js";
import type { EventListQuery } from "./schemas.js";

export const eventsRepository = {
	list(q: EventListQuery): EventRow[] {
		const base = db.select().from(events).orderBy(desc(events.createdAt));
		if (q.type) {
			return base
				.where(eq(events.type, q.type))
				.limit(q.limit)
				.offset(q.offset)
				.all();
		}
		return base.limit(q.limit).offset(q.offset).all();
	},

	insert(row: EventInsert): EventRow {
		db.insert(events).values(row).run();
		return db.select().from(events).where(eq(events.id, row.id)).get()!;
	},
};
