import { existsSync, realpathSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import Database from "better-sqlite3";
import { databaseFile, makePrivate, prepareFolder } from "./client";

const LOCK_EXTENSION = ".lock";
const RESTART_GRACE_MS = 1_000;

let held: Database.Database | null = null;

export class AlreadyRunningError extends Error {
	constructor() {
		super(
			"Invoice App is already running with this database. Use that one, or close it first. Nothing was changed.",
		);
	}
}

const realPath = (file: string): string =>
	existsSync(file) ? realpathSync(file) : join(realpathSync(dirname(file)), basename(file));

const isBusy = (err: unknown): boolean =>
	err instanceof Database.SqliteError && err.code.startsWith("SQLITE_BUSY");

export const lockDatabase = (): void => {
	const file = databaseFile();
	if (!file || held) return;
	prepareFolder(file);
	const path = realPath(file) + LOCK_EXTENSION;
	if (!existsSync(path)) makePrivate(path);
	const lock = new Database(path, { timeout: RESTART_GRACE_MS });
	try {
		lock.pragma("journal_mode = MEMORY");
		lock.exec("begin exclusive");
	} catch (err) {
		lock.close();
		throw isBusy(err) ? new AlreadyRunningError() : err;
	}
	held = lock;
};

export const unlockDatabase = (): void => {
	held?.close();
	held = null;
};
