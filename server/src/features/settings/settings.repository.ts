import { eq, ne } from "drizzle-orm";
import { db } from "@/db/client";
import { invoices, settings } from "@/db/schema";

export const settingsRepository = {
	read(key: string): unknown {
		return db.select().from(settings).where(eq(settings.key, key)).get()?.value;
	},

	write(key: string, value: unknown): void {
		db.insert(settings)
			.values({ key, value })
			.onConflictDoUpdate({ target: settings.key, set: { value } })
			.run();
	},

	all() {
		return db.select().from(settings).all();
	},

	clear(): void {
		db.delete(settings).run();
	},

	isNumberUsed(number: string): boolean {
		const row = db
			.select({ id: invoices.id })
			.from(invoices)
			.where(eq(invoices.number, number))
			.get();
		return row !== undefined;
	},

	hasIssuedInvoice(): boolean {
		const row = db
			.select({ id: invoices.id })
			.from(invoices)
			.where(ne(invoices.status, "draft"))
			.limit(1)
			.get();
		return row !== undefined;
	},
};
