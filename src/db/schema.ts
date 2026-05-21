import { sql } from "drizzle-orm";
import {
	check,
	index,
	integer,
	real,
	sqliteTable,
	text,
} from "drizzle-orm/sqlite-core";

export const clients = sqliteTable(
	"clients",
	{
		id: text("id").primaryKey(),
		name: text("name").notNull(),
		email: text("email"),
		street: text("street"),
		city: text("city"),
		postCode: text("post_code"),
		country: text("country"),
		archived: integer("archived", { mode: "boolean" })
			.notNull()
			.default(false),
		createdAt: integer("created_at", { mode: "number" })
			.notNull()
			.default(sql`(unixepoch() * 1000)`),
	},
	(t) => ({
		clientsArchivedIdx: index("clients_archived_idx").on(t.archived),
	}),
);

export const invoices = sqliteTable(
	"invoices",
	{
		id: text("id").primaryKey(),
		clientId: text("client_id")
			.notNull()
			.references(() => clients.id, { onDelete: "restrict" }),
		description: text("description").notNull(),
		status: text("status").notNull(),
		paymentTerms: integer("payment_terms").notNull(),
		createdAt: text("created_at").notNull(),
		paymentDue: text("payment_due").notNull(),
		senderStreet: text("sender_street"),
		senderCity: text("sender_city"),
		senderPostCode: text("sender_post_code"),
		senderCountry: text("sender_country"),
		total: real("total").notNull(),
		archived: integer("archived", { mode: "boolean" })
			.notNull()
			.default(false),
	},
	(t) => ({
		statusCheck: check(
			"invoices_status_check",
			sql`${t.status} in ('paid','pending','overdue','draft')`,
		),
		clientIdx: index("invoices_client_idx").on(t.clientId),
		statusIdx: index("invoices_status_idx").on(t.status),
		dueIdx: index("invoices_due_idx").on(t.paymentDue),
		archivedIdx: index("invoices_archived_idx").on(t.archived),
	}),
);

export const invoiceItems = sqliteTable(
	"invoice_items",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		invoiceId: text("invoice_id")
			.notNull()
			.references(() => invoices.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		quantity: integer("quantity").notNull(),
		price: real("price").notNull(),
		total: real("total").notNull(),
		position: integer("position").notNull(),
	},
	(t) => ({
		invoiceIdx: index("invoice_items_invoice_idx").on(t.invoiceId),
	}),
);

export type ClientRow = typeof clients.$inferSelect;
export type ClientInsert = typeof clients.$inferInsert;
export type InvoiceRow = typeof invoices.$inferSelect;
export type InvoiceInsert = typeof invoices.$inferInsert;
export type InvoiceItemRow = typeof invoiceItems.$inferSelect;
export type InvoiceItemInsert = typeof invoiceItems.$inferInsert;

export const events = sqliteTable(
	"events",
	{
		id: text("id").primaryKey(),
		type: text("type").notNull(),
		invoiceId: text("invoice_id"),
		clientId: text("client_id"),
		amount: real("amount"),
		message: text("message"),
		createdAt: integer("created_at", { mode: "number" })
			.notNull()
			.default(sql`(unixepoch() * 1000)`),
	},
	(t) => ({
		typeCheck: check(
			"events_type_check",
			sql`${t.type} in ('invoice_sent','invoice_paid','invoice_overdue','payment_received')`,
		),
		createdIdx: index("events_created_idx").on(t.createdAt),
		typeIdx: index("events_type_idx").on(t.type),
	}),
);

export type EventRow = typeof events.$inferSelect;
export type EventInsert = typeof events.$inferInsert;
