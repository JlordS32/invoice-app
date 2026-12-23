import { and, desc, eq, gte, inArray, lt, lte, sql, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { clients, invoices, payments } from "@/db/schema";
import { statusSql } from "@/features/invoices";

const TOP_CLIENTS = 5;

const due = sql`${invoices.total} - ${invoices.amountPaid}`;
const isIssued = inArray(invoices.status, ["pending", "paid"]);
const isOwing = and(eq(invoices.status, "pending"), sql`${due} > 0`);
const sum = (value: SQL | typeof invoices.total | typeof payments.amount) =>
	sql<number>`coalesce(sum(${value}), 0)`;
const rows = sql<number>`count(*)`;
const lateDays = (today: string) =>
	sql`julianday(${today}) - julianday(${invoices.paymentDue})`;

export interface CentsCount {
	cents: number;
	rows: number;
}

const nothing: CentsCount = { cents: 0, rows: 0 };

export const reportsRepository = {
	owing(overdueOn?: string): CentsCount {
		return (
			db
				.select({ cents: sum(due), rows })
				.from(invoices)
				.where(and(isOwing, overdueOn ? lt(invoices.paymentDue, overdueOn) : undefined))
				.get() ?? nothing
		);
	},

	collected(from?: string, before?: string): number {
		const row = db
			.select({ cents: sum(payments.amount) })
			.from(payments)
			.where(
				and(
					from ? gte(payments.date, from) : undefined,
					before ? lt(payments.date, before) : undefined,
				),
			)
			.get();
		return row?.cents ?? 0;
	},

	collectedByDay: (from: string) =>
		db
			.select({ date: payments.date, cents: sum(payments.amount) })
			.from(payments)
			.where(gte(payments.date, from))
			.groupBy(payments.date)
			.all(),

	invoicedByMonth: (from: string) =>
		db
			.select({
				month: sql<string>`substr(${invoices.createdAt}, 1, 7)`,
				invoiced: sum(invoices.total),
				tax: sum(sql`${invoices.taxAmount}`),
			})
			.from(invoices)
			.where(and(isIssued, gte(invoices.createdAt, from)))
			.groupBy(sql`1`)
			.all(),

	invoicedBetween: (from: string, to: string) =>
		db
			.select({ invoiced: sum(invoices.total), tax: sum(sql`${invoices.taxAmount}`) })
			.from(invoices)
			.where(and(isIssued, gte(invoices.createdAt, from), lte(invoices.createdAt, to)))
			.get(),

	paidInvoices() {
		return db
			.select({
				rows,
				averageDays: sql<
					number | null
				>`avg(max(0, julianday(${invoices.paidOn}) - julianday(${invoices.createdAt})))`,
				onTime: sql<number>`coalesce(sum(${invoices.paidOn} <= ${invoices.paymentDue}), 0)`,
			})
			.from(invoices)
			.where(and(eq(invoices.status, "paid"), sql`${invoices.total} > 0`))
			.get();
	},

	activeClients(from: string): number {
		const row = db
			.select({ rows: sql<number>`count(distinct ${invoices.clientId})` })
			.from(invoices)
			.where(and(isIssued, gte(invoices.createdAt, from)))
			.get();
		return row?.rows ?? 0;
	},

	aging: (today: string) =>
		db
			.select({
				id: sql<string>`case
					when ${lateDays(today)} <= 0 then 'current'
					when ${lateDays(today)} <= 30 then '1-30'
					when ${lateDays(today)} <= 60 then '31-60'
					else '61+' end`,
				cents: sum(due),
				rows,
			})
			.from(invoices)
			.where(isOwing)
			.groupBy(sql`1`)
			.all(),

	statuses: (today: string) =>
		db
			.select({
				status: statusSql(today),
				cents: sum(
					sql`case when ${invoices.status} = 'pending' then ${due} else ${invoices.total} end`,
				),
				rows,
			})
			.from(invoices)
			.groupBy(sql`1`)
			.all(),

	topClients() {
		const invoiced = sum(invoices.total);
		return db
			.select({ id: clients.id, name: clients.name, invoiced, outstanding: sum(due) })
			.from(invoices)
			.innerJoin(clients, eq(invoices.clientId, clients.id))
			.where(isIssued)
			.groupBy(clients.id)
			.orderBy(desc(invoiced), clients.name)
			.limit(TOP_CLIENTS)
			.all();
	},
};
