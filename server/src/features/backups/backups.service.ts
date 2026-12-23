import type { BackupInfo } from "@shared/contract";
import { closeDatabase, databaseFile, openDatabase, sqlite } from "@/db/client";
import { needsUpgrade, runMigrations } from "@/db/migrate";
import { today } from "@/features/settings";
import { log } from "@/utils/log";
import { keepDaily, keepSafetyCopy, listBackups, removeLeftovers } from "./backups.files";

let copying: Promise<unknown> | null = null;

export const prepareDatabase = async (): Promise<void> => {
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
		if (!databaseFile() || copying) return;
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
