import { closeSync, openSync, readSync } from "node:fs";
import Database from "better-sqlite3";
import { hasTable, isFromNewerVersion, isManaged, runMigrations } from "@/db/migrate";
import { errors } from "@/utils/errors";
import { HttpError } from "@/utils/http-error";

const SQLITE_HEADER = "SQLite format 3\0";
const REQUIRED_TABLES = ["clients", "invoices", "invoice_items"];

const hasSqliteHeader = (path: string): boolean => {
	const bytes = Buffer.alloc(SQLITE_HEADER.length);
	const file = openSync(path, "r");
	try {
		readSync(file, bytes, 0, bytes.length, 0);
	} finally {
		closeSync(file);
	}
	return bytes.toString("latin1") === SQLITE_HEADER;
};

const shapeOf = (sqlite: Database.Database): string =>
	JSON.stringify(
		sqlite
			.prepare(
				`select m.type, m.name, c.name as column_name, c.type as column_type
				 from sqlite_master m left join pragma_table_info(m.name) c
				 where m.name not like 'sqlite_%' and m.type <> 'index'
				 order by m.name, c.name`,
			)
			.all(),
	);

const currentShape = (): string => {
	const fresh = new Database(":memory:");
	try {
		runMigrations(fresh);
		return shapeOf(fresh);
	} finally {
		fresh.close();
	}
};

const isSound = (sqlite: Database.Database): boolean =>
	sqlite.pragma("integrity_check", { simple: true }) === "ok" &&
	isManaged(sqlite) &&
	REQUIRED_TABLES.every((table) => hasTable(sqlite, table));

export const checkAndUpgrade = (path: string): void => {
	if (!hasSqliteHeader(path)) throw errors.notABackup();
	let copy: Database.Database | undefined;
	try {
		copy = new Database(path);
		copy.pragma("trusted_schema = OFF");
		copy.pragma("journal_mode = DELETE");
		if (!isSound(copy)) throw errors.notABackup();
		if (isFromNewerVersion(copy)) throw errors.backupTooNew();
		runMigrations(copy);
		if (shapeOf(copy) !== currentShape()) throw errors.notABackup();
	} catch (err) {
		throw err instanceof HttpError ? err : errors.notABackup();
	} finally {
		copy?.close();
	}
};
