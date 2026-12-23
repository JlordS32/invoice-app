import { chmodSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import Database from "better-sqlite3";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "@/config/env";
import { closeDatabase, sqlite } from "@/db/client";
import { backupsService, prepareDatabase } from "@/features/backups";
import { newToken } from "@/utils/id";
import { API, app, configure, expectError, get, makeClient, makeInvoice, NOW, post, setNow } from "./helpers";
import { changed, download, restore } from "./backup-files";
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

describe("daily copies", () => {
	it("makes one a day and keeps 14", async () => {
		expect((await get("/backups")).body).toEqual([]);
		expect((await get("/system")).body.lastBackupAt).toBeNull();
		await backupsService.runDaily();
		expect((await get("/backups")).body).toEqual([]);
		await makeClient();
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

describe("copies that went wrong", () => {
	const place = (name: string, content: string | Buffer) => writeFileSync(join(folder, "backups", name), content);

	it("don't count, and are made again", async () => {
		await makeClient();
		await backupsService.runDaily();
		const good = readFileSync(join(folder, "backups", "daily-2026-06-15.db"));
		for (const bad of ["", "hello", good.subarray(0, good.length - 4096), good.subarray(0, 60)]) {
			place("daily-2026-06-15.db", bad);
			expect((await get("/backups")).body).toEqual([]);
			expect((await get("/system")).body.lastBackupAt).toBeNull();
			await backupsService.runDaily();
			expect((await get("/backups")).body).toHaveLength(1);
		}
	});

	it("leave nothing under the final name when the copy breaks off", async () => {
		await makeClient();
		const backup = vi.spyOn(sqlite, "backup").mockRejectedValue(new Error("disk full"));
		await expect(backupsService.runDaily()).rejects.toThrow("disk full");
		expect(readdirSync(join(folder, "backups"))).toEqual([]);
		backup.mockRestore();
	});

	it("are cleaned up at the next start", async () => {
		mkdirSync(join(folder, "backups"), { recursive: true });
		const temporary = `tmp-${newToken()}.db`;
		for (const suffix of ["", "-journal", "-wal", "-shm", ".aside"]) {
			place(temporary + suffix, "half");
			writeFileSync(join(folder, temporary + suffix), "half");
		}
		for (const name of ["tmp-notes.db", "tmp-abc.db-journal"]) {
			place(name, "mine");
			writeFileSync(join(folder, name), "mine");
		}
		closeDatabase();
		await prepareDatabase();
		expect(readdirSync(join(folder, "backups")).sort()).toEqual(["tmp-abc.db-journal", "tmp-notes.db"]);
		expect(leftovers().sort()).toEqual(["tmp-abc.db-journal", "tmp-notes.db"]);
	});
});

describe("several copies", () => {
	it("are made one at a time", async () => {
		await makeClient();
		let running = 0;
		let most = 0;
		const original = sqlite.backup.bind(sqlite);
		vi.spyOn(sqlite, "backup").mockImplementation(async (path, options) => {
			most = Math.max(most, (running += 1));
			await new Promise((resolve) => setTimeout(resolve, 20));
			const result = await original(path as string, options);
			running -= 1;
			return result;
		});
		const [, , first, second] = await Promise.all([backupsService.runDaily(), backupsService.runDaily(), download(), download()]);
		expect(most).toBe(1);
		expect(first.length).toBe(second.length);
		vi.restoreAllMocks();
	});

	it("never replace a safety copy made in the same second", async () => {
		const copy = await download();
		await makeClient({ name: "First" });
		await restore(copy);
		await makeClient({ name: "Second" });
		await makeClient({ name: "Third" });
		await restore(copy);
		const counts = files("before-restore").map((name) => {
			const db = new Database(join(folder, "backups", name), { readonly: true });
			const { n } = db.prepare("select count(*) as n from clients").get() as { n: number };
			db.close();
			return n;
		});
		expect(counts.sort()).toEqual([1, 2]);
	});

	it.skipIf(process.platform === "win32")("sit in a private folder", async () => {
		await makeClient();
		await backupsService.runDaily();
		chmodSync(join(folder, "backups"), 0o755);
		await get("/backups");
		expect(statSync(join(folder, "backups")).mode & 0o777).toBe(0o700);
		closeDatabase();
		env.DATABASE_URL = join(folder, "new", "app.db");
		await prepareDatabase();
		expect(statSync(join(folder, "new")).mode & 0o777).toBe(0o700);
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
