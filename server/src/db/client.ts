import { chmodSync, closeSync, mkdirSync, openSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { env } from "@/config/env";
import { databasePath, MEMORY_DATABASE } from "@/config/paths";

const PRIVATE_FILE = 0o600;
const BUSY_TIMEOUT_MS = 5_000;

export let sqlite: Database.Database;
export let db: BetterSQLite3Database;

export const databaseFile = (): string | null => {
	const path = databasePath(env.DATABASE_URL);
	return path === MEMORY_DATABASE ? null : path;
};

export const makePrivate = (path: string): void => {
	closeSync(openSync(path, "a", PRIVATE_FILE));
	chmodSync(path, PRIVATE_FILE);
};

export const openDatabase = (): void => {
	const file = databaseFile();
	if (file) {
		mkdirSync(dirname(file), { recursive: true });
		makePrivate(file);
	}
	sqlite = new Database(file ?? MEMORY_DATABASE);
	sqlite.pragma(`busy_timeout = ${BUSY_TIMEOUT_MS}`);
	sqlite.pragma("journal_mode = WAL");
	sqlite.pragma("foreign_keys = ON");
	db = drizzle(sqlite);
};

export const closeDatabase = (): void => {
	if (sqlite?.open) sqlite.close();
};

export const inTransaction = <T>(run: () => T): T => sqlite.transaction(run).immediate();
