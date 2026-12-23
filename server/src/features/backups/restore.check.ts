import Database from "better-sqlite3";
import { hasTable, isFromNewerVersion, isManaged, runMigrations } from "@/db/migrate";
import { areStoredSettings } from "@/features/settings";
import { errors } from "@/utils/errors";
import { HttpError } from "@/utils/http-error";
import { isDatabase } from "./backups.header";

const REQUIRED_TABLES = ["clients", "invoices", "invoice_items"];

const shapeOf = (sqlite: Database.Database): string =>
	JSON.stringify(
		sqlite
			.prepare(
				`select m.type, m.name, c.name as column_name, c.type as column_type
				 from sqlite_master m left join pragma_table_info(m.name) c
				 where m.name not like 'sqlite\\_%' escape '\\' and m.type <> 'index'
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

const runsOwnCode = (sqlite: Database.Database): boolean =>
	sqlite.prepare("select 1 from sqlite_master where type in ('trigger', 'view')").get() !==
	undefined;

const hasGoodSettings = (sqlite: Database.Database): boolean => {
	const rows = sqlite.prepare("select key, value from settings").all();
	return areStoredSettings(rows as { key: string; value: string }[]);
};

const isSound = (sqlite: Database.Database): boolean =>
	sqlite.pragma("integrity_check", { simple: true }) === "ok" &&
	!runsOwnCode(sqlite) &&
	isManaged(sqlite) &&
	REQUIRED_TABLES.every((table) => hasTable(sqlite, table));

export const checkAndUpgrade = (path: string): void => {
	if (!isDatabase(path)) throw errors.notABackup();
	let copy: Database.Database | undefined;
	try {
		copy = new Database(path);
		copy.pragma("trusted_schema = OFF");
		copy.pragma("journal_mode = DELETE");
		if (!isSound(copy)) throw errors.notABackup();
		if (isFromNewerVersion(copy)) throw errors.backupTooNew();
		runMigrations(copy);
		if (shapeOf(copy) !== currentShape() || !hasGoodSettings(copy)) throw errors.notABackup();
	} catch (err) {
		throw err instanceof HttpError ? err : errors.notABackup();
	} finally {
		copy?.close();
	}
};
