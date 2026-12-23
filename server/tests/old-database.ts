import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { migrationsDir } from "@/config/paths";

const OLD_MIGRATIONS = 3;

export const temporaryFolder = (): string => mkdtempSync(join(tmpdir(), "invoice-app-"));

export const migrationsUntil = (count: number): string => {
	const folder = temporaryFolder();
	cpSync(migrationsDir, folder, { recursive: true });
	mkdirSync(join(folder, "meta"), { recursive: true });
	const path = join(folder, "meta", "_journal.json");
	const journal = JSON.parse(readFileSync(path, "utf8"));
	writeFileSync(path, JSON.stringify({ ...journal, entries: journal.entries.slice(0, count) }));
	return folder;
};

const INVOICES = [
	["RT3080", "c_1", "Re-branding", "paid", 1, "2026-01-18", "2026-01-19", "19 Union Terrace", 1800.9, 0],
	["XM9141", "c_2", "Graphic Design", "pending", 30, "2026-02-21", "2026-03-23", "19 Union Terrace", 556, 0],
	["AA1449", "c_2", "Late one", "overdue", 14, "2026-01-07", "2026-01-21", null, 14002.33, 1],
	["RG0314", "c_1", "Website", "paid", 7, "2026-01-24", "2026-01-31", null, 0, 0],
	["FV2353", "c_1", "Logo", "draft", 7, "2026-03-05", "2026-03-12", null, 102.04, 0],
	["PD0001", "c_1", "Paid with event", "paid", 30, "2026-02-01", "2026-03-03", null, 1.01, 0],
] as const;

const ITEMS = [
	["RT3080", "Brand Guidelines", 1, 1800.9, 1800.9],
	["XM9141", "Banner Design", 1, 156, 156],
	["XM9141", "Email Design", 2, 200, 400],
	["AA1449", "Work", 7, 2000.3328571, 14002.33],
	["RG0314", "Free", 1, 0, 0],
	["FV2353", "Logo Sketches", 4, 25.51, 102.04],
	["PD0001", "Small", 1, 1.005, 1.01],
] as const;

export const SENT = Date.UTC(2026, 1, 21, 12);
export const PAID = Date.UTC(2026, 1, 20, 12);

export const makeOldDatabase = (path: string): void => {
	const sqlite = new Database(path);
	sqlite.pragma("journal_mode = WAL");
	sqlite.pragma("foreign_keys = ON");
	migrate(drizzle(sqlite), { migrationsFolder: migrationsUntil(OLD_MIGRATIONS) });
	const client = sqlite.prepare(
		"insert into clients (id, name, email, street, city, post_code, country, created_at, archived) values (?,?,?,?,?,?,?,?,?)",
	);
	client.run("c_1", "Old \"Quoted\" Client", "old@example.com", "1 St", "Sydney", "2000", "Australia", 1, 0);
	client.run("c_2", "Second", null, null, null, null, null, 2, 1);
	const invoice = sqlite.prepare(
		"insert into invoices (id, client_id, description, status, payment_terms, created_at, payment_due, sender_street, total, archived) values (?,?,?,?,?,?,?,?,?,?)",
	);
	for (const row of INVOICES) invoice.run(...row);
	const item = sqlite.prepare(
		"insert into invoice_items (invoice_id, name, quantity, price, total, position) values (?,?,?,?,?,0)",
	);
	for (const row of ITEMS) item.run(...row);
	const event = sqlite.prepare(
		"insert into events (id, type, invoice_id, client_id, amount, message, created_at) values (?,?,?,?,?,?,?)",
	);
	event.run("e_1", "invoice_sent", "XM9141", "c_2", 556, null, SENT);
	event.run("e_2", "payment_received", "PD0001", "c_1", 1.01, null, PAID);
	event.run("e_3", "invoice_overdue", "AA1449", "c_2", null, "late", SENT);
	event.run("e_4", "invoice_paid", "GONE99", null, 5.55, "deleted since", SENT);
	sqlite.close();
};
