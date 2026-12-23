import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import Database from "better-sqlite3";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { env } from "@/config/env";
import { closeDatabase, sqlite } from "@/db/client";
import { backupsService, prepareDatabase } from "@/features/backups";
import { API, app, configure, expectError, get, makeClient, makeInvoice, NOW, post, setNow } from "./helpers";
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

const download = async (): Promise<Buffer> => {
	const res = await get("/backup").buffer(true).parse((stream, done) => {
		const chunks: Buffer[] = [];
		stream.on("data", (chunk: Buffer) => chunks.push(chunk));
		stream.on("end", () => done(null, Buffer.concat(chunks)));
	});
	expect(res.headers["content-disposition"]).toBe('attachment; filename="invoice-app-2026-06-15.db"');
	return res.body as Buffer;
};

const restore = (body: Buffer) =>
	request(app).post(`${API}/restore`).set("Content-Type", "application/octet-stream").send(body);

const changed = (change: (db: Database.Database) => void, source: Buffer): Buffer => {
	const path = join(temporaryFolder(), "copy.db");
	writeFileSync(path, source);
	const db = new Database(path);
	change(db);
	db.close();
	return readFileSync(path);
};

describe("daily copies", () => {
	it("makes one a day and keeps 14", async () => {
		expect((await get("/backups")).body).toEqual([]);
		expect((await get("/system")).body.lastBackupAt).toBeNull();
		for (let day = 0; day < 16; day++) {
			setNow(NOW + day * 86_400_000);
			await backupsService.runDaily();
			await backupsService.runDaily();
		}
		const { body } = await get("/backups");
		expect(body).toHaveLength(14);
		expect(body[0].name).toBe("daily-2026-06-30.db");
		expect(body[13].name).toBe("daily-2026-06-17.db");
		expect(body[0].size).toBeGreaterThan(0);
		expect((await get("/system")).body.lastBackupAt).toBe(body[0].createdAt);
	});
});

describe("download and restore", () => {
	it("brings back the records of the copy without a restart", async () => {
		const { id } = await makeInvoice();
		const copy = await download();
		await makeClient({ name: "Later" });
		expect((await get("/clients")).body.total).toBe(2);
		expect((await restore(copy)).status).toBe(204);
		expect((await get("/clients")).body.total).toBe(1);
		expect((await get(`/invoices/${id}`)).body.number).toBe("INV-0001");
		expect((await makeInvoice()).number).toBe("INV-0002");

		expect(files("before-restore")).toHaveLength(1);
		const kept = new Database(join(folder, "backups", files("before-restore")[0] as string), { readonly: true });
		expect(kept.prepare("select count(*) as n from clients").get()).toEqual({ n: 2 });
		kept.close();
		expect(leftovers()).toEqual([]);
		expect(sqlite.pragma("journal_mode", { simple: true })).toBe("wal");
		expect(sqlite.pragma("foreign_keys", { simple: true })).toBe(1);
	});

	it("keeps sessions out of the copy and the person signed in", async () => {
		env.APP_PASSWORD = "correct horse";
		const cookie = (await post("/auth/login", { password: "correct horse" })).headers["set-cookie"]?.[0] ?? "";
		const copy = await get("/backup").set("Cookie", cookie).buffer(true).parse((stream, done) => {
			const chunks: Buffer[] = [];
			stream.on("data", (chunk: Buffer) => chunks.push(chunk));
			stream.on("end", () => done(null, Buffer.concat(chunks)));
		});
		changed((db) => expect(db.prepare("select * from sessions").all()).toEqual([]), copy.body);
		expect((await restore(copy.body).set("Cookie", cookie)).status).toBe(204);
		expect((await get("/settings").set("Cookie", cookie)).status).toBe(200);
	});

	it("upgrades an old database while restoring it", async () => {
		const path = join(temporaryFolder(), "old.db");
		makeOldDatabase(path);
		expect((await restore(readFileSync(path))).status).toBe(204);
		expect((await get("/invoices/RT3080")).body).toMatchObject({ number: "RT3080", status: "paid", total: 1800.9 });
	});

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
			copy.subarray(0, copy.length / 2),
		];
		for (const body of bad) expectError(await restore(body), 400, "invalid_backup");
		const newer = changed((db) => db.exec("insert into __drizzle_migrations (hash, created_at) values ('x', 99999999999999)"), copy);
		expectError(await restore(newer), 400, "backup_too_new");
		expectError(await post("/restore", {}), 415, "unsupported_type");
		expect((await get("/clients")).body.total).toBe(1);
		expect(leftovers()).toEqual([]);
		expect(existsSync(join(folder, "backups")) ? files("before-restore") : []).toEqual([]);
	});

	it("refuses more than 100 MB before reading it", async () => {
		const res = await request(app)
			.post(`${API}/restore`)
			.set("Content-Type", "application/octet-stream")
			.set("Content-Length", String(100 * 1024 * 1024 + 1))
			.send(Buffer.alloc(10))
			.timeout({ response: 2_000 });
		expectError(res, 413, "too_large");
	});
});
