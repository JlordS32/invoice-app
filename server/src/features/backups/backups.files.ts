import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import type { BackupInfo } from "@shared/contract";
import Database from "better-sqlite3";
import { databaseFile, makePrivate, sqlite } from "@/db/client";
import { hasTable } from "@/db/migrate";
import { clock } from "@/utils/clock";
import { errors } from "@/utils/errors";

export type BackupKind = "daily" | "before-upgrade" | "before-restore";

const KEEP = 14;
const PRIVATE_FOLDER = 0o700;
const FOLDER = "backups";

export const dataFolder = (): string => {
	const file = databaseFile();
	if (!file) throw errors.backupUnavailable();
	return dirname(file);
};

const backupFolder = (): string => {
	const folder = join(dataFolder(), FOLDER);
	mkdirSync(folder, { recursive: true, mode: PRIVATE_FOLDER });
	return folder;
};

const stamp = (): string =>
	new Date(clock.now()).toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-");

export const listBackups = (kind: BackupKind): BackupInfo[] => {
	if (!databaseFile()) return [];
	const folder = backupFolder();
	return readdirSync(folder)
		.filter((name) => name.startsWith(`${kind}-`) && name.endsWith(".db"))
		.map((name) => {
			const { mtimeMs, size } = statSync(join(folder, name));
			return { name, createdAt: Math.round(mtimeMs), size };
		})
		.sort((a, b) => b.name.localeCompare(a.name));
};

const signEveryoneOut = (path: string): void => {
	const copy = new Database(path);
	try {
		copy.pragma("journal_mode = DELETE");
		if (hasTable(copy, "sessions")) copy.exec("delete from sessions; vacuum;");
	} finally {
		copy.close();
	}
};

export const TEMPORARY_PREFIX = "tmp-";

export const removeLeftovers = (): void => {
	if (!databaseFile()) return;
	const folder = dataFolder();
	for (const name of readdirSync(folder))
		if (name.startsWith(TEMPORARY_PREFIX) && name.includes(".db"))
			rmSync(join(folder, name), { force: true });
};

export const copyDatabase = async (path: string): Promise<void> => {
	makePrivate(path);
	try {
		await sqlite.backup(path);
		signEveryoneOut(path);
	} catch (err) {
		rmSync(path, { force: true });
		throw err;
	}
};

export const keepCopy = async (kind: BackupKind, label = stamp()): Promise<string> => {
	const path = join(backupFolder(), `${kind}-${label}.db`);
	await copyDatabase(path);
	for (const { name } of listBackups(kind).slice(KEEP)) rmSync(join(backupFolder(), name));
	return path;
};
