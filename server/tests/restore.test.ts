import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import Database from "better-sqlite3";
import { beforeEach, describe, expect, it } from "vitest";
import { env } from "@/config/env";
import { closeDatabase } from "@/db/client";
import { prepareDatabase } from "@/features/backups";
import { changed, download, restore } from "./backup-files";
import { configure, expectError, get, makeClient, makeInvoice, NOW, patch, post, setNow } from "./helpers";
import { makeOldDatabase, temporaryFolder } from "./old-database";

let folder: string;

beforeEach(async () => {
	closeDatabase();
	folder = temporaryFolder();
	env.DATABASE_URL = join(folder, "app.db");
	setNow(NOW);
	await prepareDatabase();
	configure();
});

const files = (kind: string) => readdirSync(join(folder, "backups")).filter((name) => name.startsWith(kind));
const leftovers = () => readdirSync(folder).filter((name) => name.startsWith("tmp-"));

describe("checking a file before it is restored", () => {
	it("refuses other files and changes nothing", async () => {
		await makeClient();
		const copy = await download();
		const bad = [
			Buffer.from("hello"),
			Buffer.alloc(0),
			Buffer.concat([Buffer.from("SQLite format 3\0"), Buffer.alloc(5_000, 7)]),
			changed((db) => db.exec("drop table invoices"), copy),
			changed((db) => db.exec("create trigger t after insert on clients begin delete from clients; end"), copy),
			changed((db) => db.exec("alter table clients drop column phone"), copy),
			changed((db) => db.exec("create trigger sqliteXhidden after insert on clients begin delete from clients; end"), copy),
			changed((db) => db.exec("create view everyone as select * from clients"), copy),
			changed((db) => db.exec("create view sqliteXhidden as select * from clients"), copy),
			changed((db) => db.exec("create table sqliteXhidden (a)"), copy),
			copy.subarray(0, copy.length / 2),
		];
		const setting = (key: string, value: string) =>
			changed((db) => db.prepare("insert or replace into settings (key, value) values (?, ?)").run(key, value), copy);
		bad.push(
			setting("business", "{oops"),
			setting("business", '{"currency":"XXX"}'),
			setting("business", '{"logo":"https://evil.example/x.png"}'),
			setting("invoicing", "7"),
			setting("claimed_numbers", '"INV-0001"'),
			setting("before_demo", '[{"key":"business","value":{"timezone":"Nowhere"}}]'),
			setting("later", "{oops"),
		);
		for (const body of bad) expectError(await restore(body), 400, "invalid_backup");
		const newer = changed((db) => db.exec("insert into __drizzle_migrations (hash, created_at) values ('x', 99999999999999)"), copy);
		expectError(await restore(newer), 400, "backup_too_new");
		expectError(await post("/restore", {}), 415, "unsupported_type");
		expect((await get("/clients")).body.total).toBe(1);
		expect(leftovers()).toEqual([]);
		expect(existsSync(join(folder, "backups")) ? files("before-restore") : []).toEqual([]);
	});

	it("accepts the app's own copies, with every setting changed or sample data loaded", async () => {
		const { body } = await get("/settings");
		expect((await patch("/settings", body)).status).toBe(200);
		expect((await restore(await download())).status).toBe(204);
		await post("/demo");
		expect((await restore(await download())).status).toBe(204);
		expect((await get("/system")).body.demo).toBe(true);
		await post("/demo/clear");
		expect((await get("/settings")).body.business.displayName).toBe("Test Studio");
	});

	const rewrite = (table: string, from: string, to: string) => (db: Database.Database) => {
		db.unsafeMode();
		db.pragma("writable_schema = ON");
		const { changes } = db.prepare("update sqlite_master set sql = replace(sql, ?, ?) where name = ?").run(from, to, table);
		expect(changes).toBe(1);
		db.pragma("writable_schema = RESET");
	};

	it("refuses a table or index that works in another way", async () => {
		const copy = await download();
		const hostile: ((db: Database.Database) => void)[] = [
			(db) => db.exec("alter table clients add column extra text generated always as (upper(name)) virtual"),
			(db) => db.exec("create index sneaky on clients (abs(name))"),
			(db) => db.exec("drop index invoices_number_idx"),
			(db) => db.exec("drop index invoices_number_idx; create index invoices_number_idx on invoices (number)"),
			rewrite("payments", '"amount" > 0)', '"amount" < 0)'),
			rewrite("clients", "`phone` text", "phone text as (upper(name))"),
		];
		for (const change of hostile) {
			const body = changed(change, copy);
			expect(body.equals(copy)).toBe(false);
			expectError(await restore(body), 400, "invalid_backup");
		}
	});

	it("refuses copies of details that can't be read", async () => {
		const { id } = await makeInvoice();
		const { id: clientId } = await makeClient();
		await post("/recurring", { clientId, description: "Support", frequency: "monthly", nextDate: "2026-07-20", paymentTerms: 14, taxRate: 0, discountPercent: 0, items: [{ name: "A", quantity: 1, price: 1 }] });
		const copy = await download();
		for (const [table, column] of [["invoices", "client_snapshot"], ["invoices", "sender_snapshot"], ["recurring", "items"]])
			for (const value of ["{oops", "7", "null", '{"name":1}'])
				expectError(await restore(changed((db) => db.prepare(`update ${table} set ${column} = ?`).run(value), copy)), 400, "invalid_backup");
		expect((await restore(copy)).status).toBe(204);
		expect((await get(`/invoices/${id}`)).body.client.name).toBe("Acme");
	});
});

describe("a database from a newer version", () => {
	it("stops the start and stays as it was", async () => {
		closeDatabase();
		const db = new Database(env.DATABASE_URL);
		db.exec("insert into __drizzle_migrations (hash, created_at) values ('x', 99999999999999)");
		db.close();
		const before = readFileSync(env.DATABASE_URL);
		const listed = readdirSync(folder);
		await expect(prepareDatabase()).rejects.toThrow(/newer version of Invoice App/);
		expect(readFileSync(env.DATABASE_URL).equals(before)).toBe(true);
		expect(readdirSync(folder)).toEqual(listed);
	});

	it("does not mind an empty or older file", async () => {
		closeDatabase();
		env.DATABASE_URL = join(temporaryFolder(), "empty.db");
		writeFileSync(env.DATABASE_URL, "");
		await prepareDatabase();
		closeDatabase();
		env.DATABASE_URL = join(temporaryFolder(), "old.db");
		makeOldDatabase(env.DATABASE_URL);
		await prepareDatabase();
		expect((await get("/invoices")).body.total).toBe(6);
	});
});
