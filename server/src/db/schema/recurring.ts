import type { Frequency } from "@shared/contract";
import { sql } from "drizzle-orm";
import { check, index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { clients } from "./clients";
import { invoices } from "./invoices";

export interface StoredItem {
	name: string;
	quantity: number;
	price: number;
}

export const recurring = sqliteTable(
	"recurring",
	{
		id: text("id").primaryKey(),
		version: integer("version").notNull().default(1),
		clientId: text("client_id")
			.notNull()
			.references(() => clients.id, { onDelete: "restrict" }),
		description: text("description").notNull(),
		notes: text("notes"),
		frequency: text("frequency").$type<Frequency>().notNull(),
		nextDate: text("next_date").notNull(),
		anchorDay: integer("anchor_day").notNull(),
		endDate: text("end_date"),
		active: integer("active", { mode: "boolean" }).notNull().default(true),
		paymentTerms: integer("payment_terms").notNull(),
		taxRate: real("tax_rate").notNull(),
		discountPercent: real("discount_percent").notNull(),
		items: text("items", { mode: "json" }).$type<StoredItem[]>().notNull(),
		total: integer("total").notNull(),
		lastInvoiceId: text("last_invoice_id").references(() => invoices.id, {
			onDelete: "set null",
		}),
		createdAt: integer("created_at").notNull(),
	},
	(t) => [
		check(
			"recurring_frequency_check",
			sql`${t.frequency} in ('weekly','fortnightly','monthly','quarterly','yearly')`,
		),
		index("recurring_client_idx").on(t.clientId),
	],
);

export type RecurringRow = typeof recurring.$inferSelect;
export type RecurringInsert = typeof recurring.$inferInsert;
