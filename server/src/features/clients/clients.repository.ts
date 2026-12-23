import type { ClientStats } from "@shared/contract";
import { and, asc, eq, or, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { countRows } from "@/db/count";
import {
	clients,
	invoices,
	recurring,
	type ClientInsert,
	type ClientRow,
} from "@/db/schema";
import { contains } from "@/utils/like";
import type { ClientFilter } from "./clients.validation";

export interface ClientWithStats {
	client: ClientRow;
	stats: ClientStats;
}

const isIssued = sql`${invoices.status} in ('pending','paid')`;

const columns = {
	client: clients,
	stats: {
		invoiceCount: sql<number>`count(${invoices.id})`,
		invoiced: sql<number>`coalesce(sum(case when ${isIssued} then ${invoices.total} end), 0)`,
		collected: sql<number>`coalesce(sum(${invoices.amountPaid}), 0)`,
		outstanding: sql<number>`coalesce(sum(case when ${isIssued} then ${invoices.total} - ${invoices.amountPaid} end), 0)`,
		lastInvoiceAt: sql<
			string | null
		>`max(case when ${isIssued} then ${invoices.createdAt} end)`,
	},
};

const withStats = () =>
	db.select(columns).from(clients).leftJoin(invoices, eq(invoices.clientId, clients.id));

export const clientsRepository = {
	list(filter: ClientFilter): { rows: ClientWithStats[]; total: number } {
		const where = and(
			filter.q
				? or(contains(clients.name, filter.q), contains(clients.email, filter.q))
				: undefined,
			filter.archived === undefined ? undefined : eq(clients.archived, filter.archived),
		);
		const rows = withStats()
			.where(where)
			.groupBy(clients.id)
			.orderBy(asc(sql`lower(${clients.name})`), asc(clients.id))
			.limit(filter.limit)
			.offset(filter.offset)
			.all();
		return { rows, total: countRows(clients, where) };
	},

	byId(id: string): ClientRow | undefined {
		return db.select().from(clients).where(eq(clients.id, id)).get();
	},

	byIdWithStats(id: string): ClientWithStats | undefined {
		return withStats().where(eq(clients.id, id)).groupBy(clients.id).get();
	},

	insert(row: ClientInsert): void {
		db.insert(clients).values(row).run();
	},

	update(id: string, patch: Partial<ClientInsert>): void {
		if (Object.keys(patch).length === 0) return;
		db.update(clients).set(patch).where(eq(clients.id, id)).run();
	},

	raiseDraftVersions(id: string): void {
		db.update(invoices)
			.set({ version: sql`${invoices.version} + 1` })
			.where(and(eq(invoices.clientId, id), eq(invoices.status, "draft")))
			.run();
	},

	isInUse(id: string): boolean {
		return (
			countRows(invoices, eq(invoices.clientId, id)) +
				countRows(recurring, eq(recurring.clientId, id)) >
			0
		);
	},

	delete(id: string): void {
		db.delete(clients).where(eq(clients.id, id)).run();
	},
};
