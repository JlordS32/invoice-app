import type { EventType } from "@shared/contract";
import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const LEGACY_OVERDUE_EVENT = "invoice_overdue";

export const events = sqliteTable(
	"events",
	{
		id: text("id").primaryKey(),
		type: text("type").$type<EventType | typeof LEGACY_OVERDUE_EVENT>().notNull(),
		invoiceId: text("invoice_id"),
		invoiceNumber: text("invoice_number"),
		clientId: text("client_id"),
		clientName: text("client_name"),
		amount: integer("amount"),
		message: text("message"),
		createdAt: integer("created_at")
			.notNull()
			.default(sql`(unixepoch() * 1000)`),
	},
	(t) => [
		check(
			"events_type_check",
			sql`${t.type} in ('invoice_created','invoice_edited','invoice_issued','invoice_marked_sent','invoice_emailed','reminder_sent','payment_received','payment_removed','invoice_paid','invoice_voided','email_failed','invoice_overdue')`,
		),
		index("events_created_idx").on(t.createdAt),
		index("events_invoice_idx").on(t.invoiceId),
		index("events_client_idx").on(t.clientId),
	],
);

export type EventRow = typeof events.$inferSelect;
export type EventInsert = typeof events.$inferInsert;
