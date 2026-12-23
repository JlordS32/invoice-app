import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import {
	clients,
	recurring,
	type RecurringInsert,
	type RecurringRow,
} from "@/db/schema";

export interface RecurringRecord {
	recurring: RecurringRow;
	clientName: string;
}

const joined = () =>
	db
		.select({ recurring, clientName: clients.name })
		.from(recurring)
		.innerJoin(clients, eq(recurring.clientId, clients.id));

export const recurringRepository = {
	list: (): RecurringRecord[] =>
		joined().orderBy(asc(recurring.nextDate), asc(recurring.id)).all(),

	active: (): RecurringRow[] =>
		db.select().from(recurring).where(eq(recurring.active, true)).all(),

	byId: (id: string): RecurringRecord | undefined =>
		joined().where(eq(recurring.id, id)).get(),

	insert(row: RecurringInsert): void {
		db.insert(recurring).values(row).run();
	},

	update(id: string, patch: Partial<RecurringInsert>): void {
		db.update(recurring)
			.set({ ...patch, version: sql`${recurring.version} + 1` })
			.where(eq(recurring.id, id))
			.run();
	},

	delete(id: string): void {
		db.delete(recurring).where(eq(recurring.id, id)).run();
	},
};
