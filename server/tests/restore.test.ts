import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { env } from "@/config/env";
import { closeDatabase } from "@/db/client";
import { prepareDatabase } from "@/features/backups";
import { changed, download, restore } from "./backup-files";
import { configure, expectError, get, makeClient, NOW, patch, post, setNow } from "./helpers";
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
});
