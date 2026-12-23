import { existsSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import Database from "better-sqlite3";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "@/config/env";
import { closeDatabase } from "@/db/client";
import { prepareDatabase } from "@/features/backups";
import { newToken } from "@/utils/id";
import { changed, download, restore } from "./backup-files";
import { configure, expectError, get, makeClient, makeInvoice, NOW, patch, post, setNow } from "./helpers";
import { temporaryFolder } from "./old-database";

let folder: string;

beforeEach(async () => {
	closeDatabase();
	folder = temporaryFolder();
	env.DATABASE_URL = join(folder, "app.db");
	setNow(NOW);
	await prepareDatabase();
	configure();
});

const nextNumber = async () => (await get("/settings")).body.invoicing.nextNumber;

describe("a restore that was cut off", () => {
	it("gets the earlier database back at the next start", async () => {
		await makeClient();
		closeDatabase();
		const aside = join(folder, `tmp-${newToken()}.db.aside`);
		renameSync(env.DATABASE_URL, aside);
		for (const isEmptyFileLeft of [false, true]) {
			if (isEmptyFileLeft) {
				closeDatabase();
				renameSync(env.DATABASE_URL, aside);
				writeFileSync(env.DATABASE_URL, "");
			}
			await prepareDatabase();
			expect((await get("/clients")).body.total).toBe(1);
			expect(existsSync(aside)).toBe(false);
		}
	});

	it("keeps the database in use when an older one was left next to it", async () => {
		await makeClient();
		writeFileSync(join(folder, `tmp-${newToken()}.db.aside`), await download());
		await makeClient({ name: "Later" });
		closeDatabase();
		await prepareDatabase();
		expect((await get("/clients")).body.total).toBe(2);
		expect(readdirSync(folder).filter((name) => name.startsWith("tmp-"))).toEqual([]);
	});
});

describe("a restore while another program reads the database", () => {
	it("is refused and changes nothing", async () => {
		const copy = await download();
		await makeClient();
		const reader = new Database(env.DATABASE_URL);
		reader.exec("begin");
		reader.prepare("select count(*) from clients").get();
		await makeClient({ name: "Later" });
		expectError(await restore(copy), 409, "workspace_busy");
		reader.close();
		expect((await get("/clients")).body.total).toBe(2);
		expect((await restore(copy)).status).toBe(204);
		expect((await get("/clients")).body.total).toBe(0);
	});
});

describe("invoice numbers after a restore", () => {
	it("go on after the highest one used before it", async () => {
		await makeInvoice();
		const copy = await download();
		await patch("/settings", { invoicing: { nextNumber: 7 } });
		await makeInvoice();
		await makeInvoice();
		expect((await restore(copy)).status).toBe(204);
		expect((await get("/invoices")).body.total).toBe(1);
		expect(await nextNumber()).toBe(9);
		await patch("/settings", { invoicing: { nextNumber: 7 } });
		expect(await nextNumber()).toBe(9);
		await patch("/settings", { invoicing: { nextNumber: 2 } });
		expect((await makeInvoice()).number).toBe("INV-0002");
	});

	it("are not used again under an earlier prefix, or after two restores", async () => {
		const copy = await download();
		await makeInvoice();
		await patch("/settings", { invoicing: { prefix: "B-", nextNumber: 1 } });
		await makeInvoice();
		await restore(copy);
		await restore(copy);
		expect(await nextNumber()).toBe(2);
		await patch("/settings", { invoicing: { prefix: "B-", nextNumber: 1 } });
		expect((await makeInvoice()).number).toBe("B-0002");
	});

	it("ignore sample data, but outlive it", async () => {
		await post("/demo");
		const demo = await download();
		await post("/demo/clear");
		const empty = await download();
		await makeInvoice();
		await restore(demo);
		await post("/demo/clear");
		expect(await nextNumber()).toBe(2);
		await restore(empty);
		await post("/demo");
		await restore(empty);
		expect(await nextNumber()).toBe(2);
	});
});

describe("checking a hostile file", () => {
	const rewrite = (table: string, from: string, to: string) => (db: Database.Database) => {
		db.unsafeMode();
		db.pragma("writable_schema = ON");
		expect(db.prepare("update sqlite_master set sql = replace(sql, ?, ?) where name = ?").run(from, to, table).changes).toBe(1);
		db.pragma("writable_schema = RESET");
	};

	it("never runs its checks", async () => {
		await makeClient();
		const copy = await download();
		const slow = "check (length(hex(randomblob(500000000))) > 0)";
		const pragma = vi.spyOn(Database.prototype, "pragma");
		for (const [table, from] of [["clients", "`phone` text"], ["__drizzle_migrations", "hash text NOT NULL"]] as const) {
			const body = changed(rewrite(table, from, `${from} ${slow}`), copy);
			pragma.mockClear();
			expectError(await restore(body), 400, "invalid_backup");
			expect(pragma.mock.calls.flat()).not.toContain("integrity_check");
		}
		const measured = changed((db) => db.exec("analyze"), copy);
		const hidden = changed(rewrite("sqlite_stat1", "stat)", `stat ${slow})`), measured);
		pragma.mockClear();
		expectError(await restore(hidden), 400, "invalid_backup");
		expect(pragma.mock.calls.flat()).not.toContain("integrity_check");
		pragma.mockRestore();
		expect((await restore(measured)).status).toBe(204);
	});

	it("refuses dates, amounts and days that can't be real", async () => {
		const { client } = await makeInvoice();
		await post("/recurring", { clientId: client.id, description: "Support", frequency: "monthly", nextDate: "2026-07-20", paymentTerms: 14, taxRate: 0, discountPercent: 0, items: [{ name: "A", quantity: 1, price: 1 }] });
		const copy = await download();
		for (const change of [
			"recurring set anchor_day = 0",
			"recurring set anchor_day = 32",
			"recurring set next_date = 'soon'",
			"recurring set end_date = '2026-02-30'",
			"recurring set items = '[{\"name\":\"A\",\"quantity\":1,\"price\":1e300}]'",
			"invoices set created_at = '2026-13-01'",
			"invoices set payment_due = ''",
			"invoices set total = 1e300",
			"invoices set total = 1.5",
			"invoices set tax_amount = 'abc'",
			"invoices set tax_rate = 1000",
			"invoices set payment_terms = -1",
			"invoices set currency = 'nope'",
			"invoice_items set quantity = 9e999",
		])
			expect([change, (await restore(changed((db) => db.exec(`update ${change}`), copy))).body.error?.code]).toEqual([change, "invalid_backup"]);
		expect((await restore(copy)).status).toBe(204);
	});
});
