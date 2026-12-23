import { existsSync } from "node:fs";
import type { BackupInfo } from "@shared/contract";
import Database from "better-sqlite3";
import { closeDatabase, databaseFile, openDatabase, sqlite } from "@/db/client";
import { isFromNewerVersion, needsUpgrade, runMigrations } from "@/db/migrate";
import { isWorkspaceEmpty } from "@/db/workspace";
import { today } from "@/features/settings";
import { log } from "@/utils/log";
import { keepDaily, keepSafetyCopy, listBackups } from "./backups.files";
import { recoverDatabase, removeLeftovers } from "./backups.leftovers";

let copying: Promise<unknown> | null = null;

const refuseNewer = (): void => {
	const file = databaseFile();
	if (!file || !existsSync(file)) return;
	const current = new Database(file, { fileMustExist: true });
	try {
		if (isFromNewerVersion(current))
			throw new Error(
				"This database comes from a newer version of Invoice App. Update Invoice App, then start it again. Nothing was changed.",
			);
	} finally {
		current.close();
	}
};

export const prepareDatabase = async (): Promise<void> => {
	recoverDatabase();
	refuseNewer();
	openDatabase();
	removeLeftovers();
	const copy = needsUpgrade(sqlite) && databaseFile() ? await keepSafetyCopy("before-upgrade") : null;
	try {
		runMigrations(sqlite);
	} catch (err) {
		closeDatabase();
		if (copy) log.error("db", `The upgrade failed. Your data as it was is in ${copy}`);
		throw err;
	}
};

export const backupsService = {
	list: (): BackupInfo[] => listBackups("daily"),

	lastBackupAt: (): number | null => listBackups("daily")[0]?.createdAt ?? null,

	async runDaily(): Promise<void> {
		if (!databaseFile() || copying || isWorkspaceEmpty()) return;
		const label = today();
		if (listBackups("daily").some(({ name }) => name === `daily-${label}.db`)) return;
		copying = keepDaily(label);
		try {
			await copying;
		} finally {
			copying = null;
		}
	},

	isCopying: (): boolean => copying !== null,
};
