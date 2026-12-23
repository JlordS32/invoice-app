import type { Currency, Party, PaymentMethod, Sender } from "@shared/contract";
import { sql } from "drizzle-orm";
import {
	check,
	index,
	integer,
	real,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { clients } from "./clients";

export type StoredStatus = "draft" | "pending" | "paid" | "void";

export const invoices = sqliteTable(
	"invoices",
	{
		id: text("id").primaryKey(),
		version: integer("version").notNull().default(1),
		number: text("number"),
		clientId: text("client_id")
			.notNull()
			.references(() => clients.id, { onDelete: "restrict" }),
		description: text("description").notNull(),
		status: text("status").$type<StoredStatus>().notNull(),
		paymentTerms: integer("payment_terms").notNull(),
		createdAt: text("created_at").notNull(),
		paymentDue: text("payment_due").notNull(),
		currency: text("currency").$type<Currency>(),
		taxLabel: text("tax_label"),
		taxRate: real("tax_rate").notNull().default(0),
		discountPercent: real("discount_percent").notNull().default(0),
		subtotal: integer("subtotal").notNull(),
		discountAmount: integer("discount_amount").notNull().default(0),
		deductions: integer("deductions").notNull().default(0),
		taxAmount: integer("tax_amount").notNull().default(0),
		total: integer("total").notNull(),
		amountPaid: integer("amount_paid").notNull().default(0),
		notes: text("notes"),
		clientSnapshot: text("client_snapshot", { mode: "json" }).$type<Party>(),
		senderSnapshot: text("sender_snapshot", { mode: "json" }).$type<Sender>(),
		sentAt: integer("sent_at"),
		sentOn: text("sent_on"),
		emailedAt: integer("emailed_at"),
		lastReminderAt: integer("last_reminder_at"),
		reminderStage: integer("reminder_stage"),
		paidOn: text("paid_on"),
		archived: integer("archived", { mode: "boolean" }).notNull().default(false),
		recurringId: text("recurring_id"),
		recurringDate: text("recurring_date"),
	},
	(t) => [
		check(
			"invoices_status_check",
			sql`${t.status} in ('draft','pending','paid','void')`,
		),
		uniqueIndex("invoices_number_idx").on(t.number),
		uniqueIndex("invoices_recurring_idx").on(t.recurringId, t.recurringDate),
		index("invoices_client_idx").on(t.clientId),
		index("invoices_status_idx").on(t.status),
		index("invoices_due_idx").on(t.paymentDue),
		index("invoices_created_idx").on(t.createdAt),
		index("invoices_archived_idx").on(t.archived),
	],
);

export const invoiceItems = sqliteTable(
	"invoice_items",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		invoiceId: text("invoice_id")
			.notNull()
			.references(() => invoices.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		quantity: real("quantity").notNull(),
		price: integer("price").notNull(),
		total: integer("total").notNull(),
		position: integer("position").notNull(),
	},
	(t) => [index("invoice_items_invoice_idx").on(t.invoiceId)],
);

export const payments = sqliteTable(
	"payments",
	{
		id: text("id").primaryKey(),
		invoiceId: text("invoice_id")
			.notNull()
			.references(() => invoices.id, { onDelete: "restrict" }),
		amount: integer("amount").notNull(),
		date: text("date").notNull(),
		method: text("method").$type<PaymentMethod>().notNull(),
		note: text("note"),
		createdAt: integer("created_at").notNull(),
	},
	(t) => [
		check("payments_method_check", sql`${t.method} in ('bank','card','cash','other')`),
		check("payments_amount_check", sql`${t.amount} > 0`),
		index("payments_invoice_idx").on(t.invoiceId),
		index("payments_date_idx").on(t.date),
	],
);

export type InvoiceRow = typeof invoices.$inferSelect;
export type InvoiceInsert = typeof invoices.$inferInsert;
export type InvoiceItemRow = typeof invoiceItems.$inferSelect;
export type InvoiceItemInsert = typeof invoiceItems.$inferInsert;
export type PaymentRow = typeof payments.$inferSelect;
export type PaymentInsert = typeof payments.$inferInsert;
