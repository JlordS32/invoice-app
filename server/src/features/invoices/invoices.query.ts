import type { InvoiceStatus } from "@shared/contract";
import { and, asc, desc, eq, gte, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { clients, invoices, type ClientRow, type InvoiceRow } from "@/db/schema";
import { contains } from "@/utils/like";
import type { InvoiceFilter } from "./invoices.validation";

export const statusSql = (today: string): SQL<InvoiceStatus> => sql<InvoiceStatus>`case
	when ${invoices.status} <> 'pending' then ${invoices.status}
	when ${invoices.paymentDue} < ${today} then 'overdue'
	when ${invoices.amountPaid} > 0 then 'partial'
	else 'pending' end`;

export const deriveStatus = (row: InvoiceRow, today: string): InvoiceStatus => {
	if (row.status !== "pending") return row.status;
	if (row.paymentDue < today) return "overdue";
	return row.amountPaid > 0 ? "partial" : "pending";
};

const order: Record<InvoiceFilter["sort"], SQL> = {
	newest: desc(invoices.createdAt),
	oldest: asc(invoices.createdAt),
	"amount-desc": desc(invoices.total),
	"amount-asc": asc(invoices.total),
	due: asc(invoices.paymentDue),
};

const snapshotField = (field: "name" | "email") =>
	sql`json_extract(${invoices.clientSnapshot}, ${`$.${field}`})`;

const AMOUNT = /^\d+(\.\d*)?$/;

const totalText = sql`printf('%d.%02d', ${invoices.total} / 100, ${invoices.total} % 100)`;

const matchesTotal = (text: string): SQL | undefined => {
	const amount = text.replace(/[$,\s]/g, "");
	return AMOUNT.test(amount) ? sql`instr(${totalText}, ${amount}) = 1` : undefined;
};

const matches = (text: string) =>
	or(
		matchesTotal(text),
		contains(invoices.number, text),
		contains(invoices.description, text),
		contains(clients.name, text),
		contains(clients.email, text),
		contains(snapshotField("name"), text),
		contains(snapshotField("email"), text),
	);

const conditions = (filter: InvoiceFilter, today: string) =>
	and(
		filter.q ? matches(filter.q) : undefined,
		filter.status?.length ? inArray(statusSql(today), filter.status) : undefined,
		filter.clientId ? eq(invoices.clientId, filter.clientId) : undefined,
		filter.from ? gte(invoices.createdAt, filter.from) : undefined,
		filter.to ? lte(invoices.createdAt, filter.to) : undefined,
		filter.archived === undefined ? undefined : eq(invoices.archived, filter.archived),
	);

export interface InvoiceWithClient {
	invoice: InvoiceRow;
	client: ClientRow;
}

export const listInvoices = (
	filter: InvoiceFilter,
	today: string,
): { rows: InvoiceWithClient[]; total: number } => {
	const where = conditions(filter, today);
	const joined = eq(invoices.clientId, clients.id);
	const newestFirst = filter.sort === "oldest" ? sql`${invoices}.rowid` : sql`${invoices}.rowid desc`;
	const rows = db
		.select({ invoice: invoices, client: clients })
		.from(invoices)
		.innerJoin(clients, joined)
		.where(where)
		.orderBy(order[filter.sort], newestFirst)
		.limit(filter.limit)
		.offset(filter.offset)
		.all();
	const counted = db
		.select({ total: sql<number>`count(*)` })
		.from(invoices)
		.innerJoin(clients, joined)
		.where(where)
		.get();
	return { rows, total: counted?.total ?? 0 };
};
