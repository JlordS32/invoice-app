import Database from "better-sqlite3";
import { runMigrations } from "@/db/migrate";
import { areStoredSettings } from "@/features/settings";
import { errors } from "@/utils/errors";
import { HttpError } from "@/utils/http-error";
import { isDatabase } from "./backups.header";
import { hasGoodRecords } from "./restore.records";
import { assertKnownShape } from "./restore.shape";

const hasGoodSettings = (sqlite: Database.Database): boolean => {
	const rows = sqlite.prepare("select key, value from settings").all();
	return areStoredSettings(rows as { key: string; value: string }[]);
};

const isIntact = (sqlite: Database.Database): boolean =>
	sqlite.pragma("integrity_check", { simple: true }) === "ok";

export const checkAndUpgrade = (path: string): void => {
	if (!isDatabase(path)) throw errors.notABackup();
	let copy: Database.Database | undefined;
	try {
		copy = new Database(path);
		copy.pragma("trusted_schema = OFF");
		assertKnownShape(copy);
		copy.pragma("journal_mode = DELETE");
		if (!isIntact(copy)) throw errors.notABackup();
		runMigrations(copy);
		if (!hasGoodSettings(copy) || !hasGoodRecords(copy)) throw errors.notABackup();
	} catch (err) {
		throw err instanceof HttpError ? err : errors.notABackup();
	} finally {
		copy?.close();
	}
};
