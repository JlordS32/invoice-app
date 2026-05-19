import { buildApp } from "@/app.js";
import { db } from "@/db/client.js";
import { clients, events, invoiceItems, invoices } from "@/db/schema.js";

export const app = buildApp();

export const resetDb = () => {
	db.delete(events).run();
	db.delete(invoiceItems).run();
	db.delete(invoices).run();
	db.delete(clients).run();
};

export const insertClient = (
	overrides: Partial<typeof clients.$inferInsert> = {},
) => {
	const row = {
		id: overrides.id ?? "c_test",
		name: overrides.name ?? "Test Client",
		email: overrides.email ?? "test@example.com",
		street: overrides.street ?? "1 Test St",
		city: overrides.city ?? "Sydney",
		postCode: overrides.postCode ?? "NSW 2000",
		country: overrides.country ?? "Australia",
	};
	db.insert(clients).values(row).run();
	return row;
};
