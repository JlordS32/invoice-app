import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const clients = sqliteTable(
	"clients",
	{
		id: text("id").primaryKey(),
		name: text("name").notNull(),
		email: text("email"),
		phone: text("phone"),
		taxId: text("tax_id"),
		notes: text("notes"),
		street: text("street"),
		city: text("city"),
		postCode: text("post_code"),
		country: text("country"),
		archived: integer("archived", { mode: "boolean" }).notNull().default(false),
		createdAt: integer("created_at")
			.notNull()
			.default(sql`(unixepoch() * 1000)`),
	},
	(t) => [index("clients_archived_idx").on(t.archived)],
);

export type ClientRow = typeof clients.$inferSelect;
export type ClientInsert = typeof clients.$inferInsert;
