import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { db } from "@/db/client";
import { sessions, settings } from "@/db/schema";
import { reserveNumbers, settingsService } from "@/features/settings";

const invoiceNumbers = (sqlite: Database.Database): string[] =>
	sqlite.prepare("select number from invoices where number is not null").pluck().all() as string[];

const carryNumbers = (incoming: Database.Database): void => {
	const target = drizzle(incoming);
	const rows = target.select().from(settings).all();
	const stored = Object.fromEntries(rows.map(({ key, value }) => [key, value]));
	const used = settingsService.usedNumbers();
	if (used.length === 0) return;
	const changes = reserveNumbers(stored, used, invoiceNumbers(incoming));
	for (const [key, value] of Object.entries(changes))
		target
			.insert(settings)
			.values({ key, value })
			.onConflictDoUpdate({ target: settings.key, set: { value } })
			.run();
};

const carrySignIns = (incoming: Database.Database): void => {
	const target = drizzle(incoming);
	const kept = db.select().from(sessions).all();
	target.delete(sessions).run();
	if (kept.length > 0) target.insert(sessions).values(kept).run();
};

export const carryOver = (path: string): void => {
	const incoming = new Database(path);
	try {
		incoming
			.transaction(() => {
				carrySignIns(incoming);
				carryNumbers(incoming);
			})
			.immediate();
	} finally {
		incoming.close();
	}
};
