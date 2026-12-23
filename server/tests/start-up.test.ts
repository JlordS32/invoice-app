import { spawn, type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { env } from "@/config/env";
import { rootDir } from "@/config/paths";
import { closeDatabase, openDatabase } from "@/db/client";
import { AlreadyRunningError, lockDatabase, unlockDatabase } from "@/db/lock";
import { makeOldDatabase, temporaryFolder } from "./old-database";

const TSX = pathToFileURL(createRequire(import.meta.url).resolve("tsx")).href;
const running = new Set<ChildProcess>();

const start = (database: string, port = 0) => {
	const child = spawn(process.execPath, ["--import", TSX, join(rootDir, "server", "src", "server.ts")], {
		cwd: dirname(database),
		env: {
			...process.env,
			NODE_ENV: "production",
			DATABASE_URL: database,
			PORT: String(port),
			TSX_TSCONFIG_PATH: join(rootDir, "server", "tsconfig.json"),
		},
	});
	running.add(child);
	let output = "";
	const isReady = new Promise<void>((resolve) => {
		const read = (chunk: Buffer) => {
			output += chunk.toString();
			if (output.includes("Invoice App is on")) resolve();
		};
		child.stdout.on("data", read);
		child.stderr.on("data", read);
	});
	const ended = new Promise<number | null>((resolve) => child.once("close", resolve));
	return { child, isReady: Promise.race([isReady, ended]), ended, output: () => output };
};

const contents = (folder: string) =>
	readdirSync(folder)
		.filter((name) => !name.endsWith("-shm") && name !== "app.db.lock" && name !== "backups")
		.sort()
		.map((name) => [name, createHash("sha256").update(readFileSync(join(folder, name))).digest("hex")]);

afterEach(() => {
	unlockDatabase();
	for (const child of running) child.kill("SIGKILL");
	running.clear();
});

describe("starting a second copy", () => {
	it("stops with a message and leaves the database alone, until the first one is gone", async () => {
		const folder = temporaryFolder();
		const database = join(folder, "app.db");
		const first = start(database);
		await first.isReady;
		expect(first.output()).toContain("Invoice App is on");
		const before = contents(folder);

		const second = start(database);
		expect(await second.ended).toBe(1);
		expect(second.output()).toMatch(/already running with this database/);
		expect(second.output()).not.toMatch(/\n\s+at /);
		expect(contents(folder)).toEqual(before);

		first.child.kill("SIGKILL");
		await first.ended;
		const third = start(database);
		await third.isReady;
		expect(third.output()).toContain("Invoice App is on");
		third.child.kill("SIGKILL");
		await third.ended;
	});

	it("does not upgrade the database when the port is taken", async () => {
		const folder = temporaryFolder();
		const database = join(folder, "app.db");
		makeOldDatabase(database);
		const before = contents(folder);
		const other: Server = createServer();
		await new Promise<void>((resolve) => other.listen(0, "127.0.0.1", resolve));
		const late = start(database, (other.address() as AddressInfo).port);
		expect(await late.ended).toBe(1);
		expect(late.output()).toMatch(/already in use/);
		expect(contents(folder)).toEqual(before);
		expect(existsSync(join(folder, "backups"))).toBe(false);
		other.close();
	});
});

describe("the lock", () => {
	it("belongs to one database and stays while the database is closed and opened", async () => {
		closeDatabase();
		env.DATABASE_URL = join(temporaryFolder(), "app.db");
		lockDatabase();
		openDatabase();
		closeDatabase();
		openDatabase();
		const same = start(env.DATABASE_URL);
		expect(await same.ended).toBe(1);
		const other = start(join(temporaryFolder(), "app.db"));
		await other.isReady;
		expect(other.output()).toContain("Invoice App is on");
		other.child.kill("SIGKILL");
		await other.ended;
	});

	it("says what is wrong in plain words", () => {
		expect(new AlreadyRunningError().message).toMatch(/Nothing was changed/);
	});
});
