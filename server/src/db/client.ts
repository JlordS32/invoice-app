import { chmodSync, closeSync, mkdirSync, openSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { DEFAULT_DATABASE_URL, env } from "@/config/env";
import { databasePath, MEMORY_DATABASE } from "@/config/paths";
import { followLink } from "@/utils/follow-link";
import { fold, FOLD_FUNCTION } from "@/utils/like";

const PRIVATE_FILE = 0o600;
export const PRIVATE_FOLDER = 0o700;
const BUSY_TIMEOUT_MS = 5_000;

export let sqlite: Database.Database;
export let db: BetterSQLite3Database;

export const databaseFile = (): string | null => {
	const path = databasePath(env.DATABASE_URL);
	return path === MEMORY_DATABASE ? null : followLink(path);
};

export const makePrivate = (path: string): void => {
	closeSync(openSync(path, "a", PRIVATE_FILE));
	chmodSync(path, PRIVATE_FILE);
};

export const prepareFolder = (file: string): void => {
	const folder = dirname(file);
	mkdirSync(folder, { recursive: true, mode: PRIVATE_FOLDER });
	if (file === databasePath(DEFAULT_DATABASE_URL)) chmodSync(folder, PRIVATE_FOLDER);
};

export const openDatabase = (): void => {
	const file = databaseFile();
	if (file) {
		prepareFolder(file);
		makePrivate(file);
	}
	sqlite = new Database(file ?? MEMORY_DATABASE);
	sqlite.pragma(`busy_timeout = ${BUSY_TIMEOUT_MS}`);
	sqlite.pragma("journal_mode = WAL");
	sqlite.pragma("synchronous = FULL");
	sqlite.pragma("foreign_keys = ON");
	sqlite.function(FOLD_FUNCTION, { deterministic: true }, (value) =>
		value === null ? null : fold(String(value)),
	);
	db = drizzle(sqlite);
};

export const closeDatabase = (): void => {
	if (sqlite?.open) sqlite.close();
};

export const inTransaction = <T>(run: () => T): T => sqlite.transaction(run).immediate();
