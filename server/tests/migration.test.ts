import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { InvoiceDetail } from "@shared/contract";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { beforeEach, describe, expect, it } from "vitest";
import { env } from "@/config/env";
import { closeDatabase, sqlite } from "@/db/client";
import { prepareDatabase } from "@/features/backups";
import { configure, get, NOW, patch, setNow } from "./helpers";
import { makeOldDatabase, migrationsUntil, SENT, temporaryFolder } from "./old-database";

let folder: string;

beforeEach(async () => {
	closeDatabase();
	folder = temporaryFolder();
	env.DATABASE_URL = join(folder, "app.db");
	makeOldDatabase(env.DATABASE_URL);
	setNow(NOW);
	await prepareDatabase();
});

const invoice = async (id: string): Promise<InvoiceDetail> => (await get(`/invoices/${id}`)).body;

describe("upgrading an old database", () => {
	it("keeps every record", () => {
		const count = (table: string) =>
			(sqlite.prepare(`select count(*) as n from ${table}`).get() as { n: number }).n;
		expect(["clients", "invoices", "invoice_items", "events", "payments"].map(count)).toEqual([2, 6, 7, 4, 2]);
		expect(sqlite.pragma("foreign_key_check")).toEqual([]);
		expect(sqlite.pragma("foreign_keys", { simple: true })).toBe(1);
	});

	it("turns money into cents and gives issued invoices their id as number", async () => {
		expect(await invoice("RT3080")).toMatchObject({
			number: "RT3080",
			status: "paid",
			total: 1800.9,
			subtotal: 1800.9,
			taxRate: 0,
			taxAmount: 0,
			currency: "AUD",
			client: { name: 'Old "Quoted" Client', address: { street: "1 St" } },
			sender: { address: { street: "19 Union Terrace", city: null } },
			items: [{ quantity: 1, price: 1800.9, total: 1800.9 }],
		});
		expect(sqlite.prepare("select price, total from invoice_items where invoice_id = 'PD0001'").get()).toEqual({ price: 101, total: 101 });
		expect((await invoice("AA1449")).total).toBe(14002.33);
	});

	it("keeps statuses, with stored overdue becoming issued", async () => {
		const stored = sqlite.prepare("select id, status, number from invoices order by id").all();
		expect(stored).toEqual([
			{ id: "AA1449", status: "pending", number: "AA1449" },
			{ id: "FV2353", status: "draft", number: null },
			{ id: "PD0001", status: "paid", number: "PD0001" },
			{ id: "RG0314", status: "paid", number: "RG0314" },
			{ id: "RT3080", status: "paid", number: "RT3080" },
			{ id: "XM9141", status: "pending", number: "XM9141" },
		]);
		expect(await invoice("AA1449")).toMatchObject({ status: "overdue", archived: true });
		expect(await invoice("XM9141")).toMatchObject({ sentAt: SENT, emailedAt: null });
	});

	it("records a payment for each paid invoice", async () => {
		expect(await invoice("RT3080")).toMatchObject({ paidOn: "2026-01-19", amountDue: 0, payments: [{ amount: 1800.9, date: "2026-01-19" }] });
		expect(await invoice("PD0001")).toMatchObject({ paidOn: "2026-02-20", payments: [{ amount: 1.01, date: "2026-02-20" }] });
		expect((await invoice("RG0314")).payments).toEqual([]);
	});

	it("names the events and hides the type that is gone", async () => {
		const { data } = (await get("/events")).body;
		expect(data).toHaveLength(3);
		expect(data).toContainEqual(expect.objectContaining({ id: "e_1", type: "invoice_issued", invoiceNumber: "XM9141", clientName: "Second", amount: 556 }));
		expect(data).toContainEqual(expect.objectContaining({ id: "e_4", invoiceNumber: "GONE99", clientName: null, amount: 5.55 }));
		expect(sqlite.prepare("select type from events where id = 'e_3'").get()).toEqual({ type: "invoice_overdue" });
	});

	it("fills the sender name from the settings, because it was never stored", async () => {
		configure({ business: { address: { street: "New place", city: "", postCode: "", country: "" } } });
		expect((await invoice("RT3080")).sender).toMatchObject({ name: "Test Studio", address: { street: "19 Union Terrace" } });
	});

	it("copies the old file first, once", async () => {
		const copies = () => readdirSync(join(folder, "backups"));
		expect(copies()).toHaveLength(1);
		expect(copies()[0]).toMatch(/^before-upgrade-/);
		const copy = new Database(join(folder, "backups", copies()[0] as string), { readonly: true });
		expect(copy.prepare("select total from invoices where id = 'RT3080'").get()).toEqual({ total: 1800.9 });
		copy.close();
		closeDatabase();
		await prepareDatabase();
		expect(copies()).toHaveLength(1);
		expect((await invoice("RT3080")).payments).toHaveLength(1);
	});

	it.skipIf(process.platform === "win32")("keeps the files private", () => {
		expect(statSync(env.DATABASE_URL).mode & 0o777).toBe(0o600);
		const [copy] = readdirSync(join(folder, "backups"));
		expect(statSync(join(folder, "backups", copy as string)).mode & 0o777).toBe(0o600);
	});
});

describe("upgrading a database from before versions", () => {
	it("starts every invoice and repeat invoice at version 1", async () => {
		closeDatabase();
		env.DATABASE_URL = join(temporaryFolder(), "app.db");
		const old = new Database(env.DATABASE_URL);
		migrate(drizzle(old), { migrationsFolder: migrationsUntil(4) });
		old.exec(`
			insert into clients (id, name) values ('c_1', 'Acme');
			insert into invoices (id, client_id, description, status, payment_terms, created_at, payment_due, subtotal, total) values
				('i_1', 'c_1', 'One', 'draft', 14, '2026-06-01', '2026-06-15', 1000, 1000),
				('i_2', 'c_1', 'Two', 'draft', 14, '2026-06-01', '2026-06-15', 1000, 1000);
			insert into recurring (id, client_id, description, frequency, next_date, anchor_day, payment_terms, tax_rate, discount_percent, items, total, created_at)
				values ('r_1', 'c_1', 'Support', 'monthly', '2026-07-01', 1, 14, 0, 0, '[]', 0, 1);
		`);
		old.close();
		await prepareDatabase();
		expect(await invoice("i_1")).toMatchObject({ version: 1, total: 10 });
		expect((await patch("/invoices/i_2", { version: 1, description: "New" })).body.version).toBe(2);
		expect((await get("/recurring")).body[0]).toMatchObject({ id: "r_1", version: 1 });
	});
});

const upgradeFrom = async (migrations: number, rows: string) => {
	closeDatabase();
	env.DATABASE_URL = join(temporaryFolder(), "app.db");
	const old = new Database(env.DATABASE_URL);
	migrate(drizzle(old), { migrationsFolder: migrationsUntil(migrations) });
	old.exec(rows);
	old.close();
	await prepareDatabase();
};

describe("upgrading a database from before deductions", () => {
	it("splits the subtotal and leaves the total alone", async () => {
		await upgradeFrom(6, `
			insert into clients (id, name) values ('c_1', 'Acme');
			insert into invoices (id, client_id, description, status, payment_terms, created_at, payment_due, tax_rate, discount_percent, subtotal, discount_amount, tax_amount, total) values
				('i_1', 'c_1', 'Deposit', 'draft', 14, '2026-06-01', '2026-06-15', 10, 10, 80000, 8000, 7200, 79200),
				('i_2', 'c_1', 'Plain', 'draft', 14, '2026-06-01', '2026-06-15', 0, 0, 1000, 0, 0, 1000);
			insert into invoice_items (invoice_id, name, quantity, price, total, position) values
				('i_1', 'Work', 1, 100000, 100000, 0), ('i_1', 'Deposit', 1, -15000, -15000, 1), ('i_1', 'More', 1, -5000, -5000, 2), ('i_2', 'Work', 1, 1000, 1000, 0);
		`);
		expect(await invoice("i_1")).toMatchObject({ version: 1, subtotal: 1000, discountAmount: 80, deductions: 200, taxAmount: 72, total: 792 });
		expect(await invoice("i_2")).toMatchObject({ subtotal: 10, deductions: 0, total: 10 });
	});
});

describe("upgrading a database from before sent and issued were apart", () => {
	const upgrade = (rows: string) => upgradeFrom(5, rows);

	it("keeps the sent moments and events, in order", async () => {
		await upgrade(`
			insert into clients (id, name) values ('c_1', 'Acme');
			insert into invoices (id, number, client_id, description, status, payment_terms, created_at, payment_due, subtotal, total, sent_at, sent_on)
				values ('i_1', 'INV-1', 'c_1', 'One', 'pending', 14, '2026-06-01', '2026-06-15', 1000, 1000, 5, '2026-06-01');
			insert into events (id, type, invoice_id, created_at) values ('e_1', 'invoice_created', 'i_1', 5), ('e_2', 'invoice_issued', 'i_1', 5);
		`);
		expect(await invoice("i_1")).toMatchObject({ sentAt: 5, version: 1 });
		expect((await get("/events")).body.data.map((e: { id: string }) => e.id)).toEqual(["e_2", "e_1"]);
	});

	it("keeps the tax a workspace already had, whatever its currency", async () => {
		await upgrade(`insert into settings (key, value) values ('business', '{"displayName":"Kiwi","currency":"NZD"}')`);
		expect((await get("/settings")).body.invoicing).toMatchObject({ taxLabel: "GST", taxRate: 10, nextNumber: 1 });
		await upgrade(`insert into settings (key, value) values ('business', '{"currency":"EUR"}'), ('invoicing', '{"taxLabel":"VAT","nextNumber":7}')`);
		expect((await get("/settings")).body.invoicing).toMatchObject({ taxLabel: "VAT", taxRate: 10, nextNumber: 7 });
		await upgrade("");
		await patch("/settings", { business: { currency: "EUR" } });
		expect((await get("/settings")).body.invoicing).toMatchObject({ taxLabel: "Tax", taxRate: 0 });
	});
});
