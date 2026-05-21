import { and, eq, inArray, like, or, sql } from "drizzle-orm";
import { db } from "@/db/client.js";
import { clients, type ClientInsert, type ClientRow } from "@/db/schema.js";
import type { ClientListQuery } from "./schemas.js";

export const clientsRepository = {
	list(q: ClientListQuery): { rows: ClientRow[]; total: number } {
		const filters = [
			q.q
				? or(
						like(clients.name, `%${q.q}%`),
						like(clients.email, `%${q.q}%`),
					)
				: undefined,
			q.archived !== undefined
				? eq(clients.archived, q.archived)
				: undefined,
		].filter(Boolean);
		const where = filters.length ? and(...filters) : undefined;

		const rows = db
			.select()
			.from(clients)
			.where(where)
			.limit(q.limit)
			.offset(q.offset)
			.all();
		const totalRow = db
			.select({ count: sql<number>`count(*)` })
			.from(clients)
			.where(where)
			.get();
		return { rows, total: totalRow?.count ?? 0 };
	},

	byId(id: string): ClientRow | undefined {
		return db.select().from(clients).where(eq(clients.id, id)).get();
	},

	existingIds(ids: string[]): Set<string> {
		if (ids.length === 0) return new Set();
		const rows = db
			.select({ id: clients.id })
			.from(clients)
			.where(inArray(clients.id, ids))
			.all();
		return new Set(rows.map((r) => r.id));
	},

	insert(row: ClientInsert): ClientRow {
		db.insert(clients).values(row).run();
		return this.byId(row.id)!;
	},

	update(id: string, patch: Partial<ClientInsert>): ClientRow | undefined {
		if (Object.keys(patch).length === 0) return this.byId(id);
		db.update(clients).set(patch).where(eq(clients.id, id)).run();
		return this.byId(id);
	},

	setArchivedMany(ids: string[], archived: boolean): void {
		if (ids.length === 0) return;
		db.update(clients)
			.set({ archived })
			.where(inArray(clients.id, ids))
			.run();
	},

	deleteMany(ids: string[]): void {
		if (ids.length === 0) return;
		db.delete(clients).where(inArray(clients.id, ids)).run();
	},
};
