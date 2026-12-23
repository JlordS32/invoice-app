import { chmodSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import type { BackupInfo } from "@shared/contract";
import Database from "better-sqlite3";
import { databaseFile, makePrivate, PRIVATE_FOLDER, sqlite } from "@/db/client";
import { hasTable } from "@/db/migrate";
import { clock } from "@/utils/clock";
import { errors } from "@/utils/errors";
import { newToken } from "@/utils/id";
import { oneAtATime } from "@/utils/queue";
import { isCompleteDatabase } from "./backups.header";

export type BackupKind = "daily" | "before-upgrade" | "before-restore";

const KEEP = 14;
const FOLDER = "backups";
const EXTENSION = ".db";
const TEMPORARY_PREFIX = "tmp-";
const DATABASE_SUFFIXES = ["", "-wal", "-shm", "-journal"];

export const exclusively = oneAtATime();

export const dataFolder = (): string => {
	const file = databaseFile();
	if (!file) throw errors.backupUnavailable();
	return dirname(file);
};

const backupFolder = (): string => {
	const folder = join(dataFolder(), FOLDER);
	mkdirSync(folder, { recursive: true, mode: PRIVATE_FOLDER });
	chmodSync(folder, PRIVATE_FOLDER);
	return folder;
};

export const temporaryPath = (folder = dataFolder()): string =>
	join(folder, `${TEMPORARY_PREFIX}${newToken()}${EXTENSION}`);

export const removeDatabase = (path: string): void => {
	for (const suffix of DATABASE_SUFFIXES) rmSync(path + suffix, { force: true });
};

const stamp = (): string =>
	new Date(clock.now()).toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-");

const labelOf = (name: string): string => name.slice(0, -EXTENSION.length);

export const listBackups = (kind: BackupKind): BackupInfo[] => {
	if (!databaseFile()) return [];
	const folder = backupFolder();
	return readdirSync(folder)
		.filter((name) => name.startsWith(`${kind}-`) && name.endsWith(EXTENSION))
		.filter((name) => isCompleteDatabase(join(folder, name)))
		.map((name) => {
			const { mtimeMs, size } = statSync(join(folder, name));
			return { name, createdAt: Math.round(mtimeMs), size };
		})
		.sort((a, b) => labelOf(b.name).localeCompare(labelOf(a.name), "en", { numeric: true }));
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

export const removeLeftovers = (): void => {
	if (!databaseFile()) return;
	for (const folder of [dataFolder(), backupFolder()])
		for (const name of readdirSync(folder))
			if (name.startsWith(TEMPORARY_PREFIX) && name.includes(EXTENSION))
				rmSync(join(folder, name), { force: true });
};

export const copyDatabase = (path: string): Promise<void> =>
	exclusively(async () => {
		makePrivate(path);
		try {
			await sqlite.backup(path);
			signEveryoneOut(path);
		} catch (err) {
			removeDatabase(path);
			throw err;
		}
	});

const unusedPath = (folder: string, base: string): string => {
	let path = join(folder, base + EXTENSION);
	for (let copy = 2; existsSync(path); copy += 1) path = join(folder, `${base}-${copy}${EXTENSION}`);
	return path;
};

const keep = async (kind: BackupKind, findPath: (folder: string) => string): Promise<string> => {
	const folder = backupFolder();
	const temporary = temporaryPath(folder);
	await copyDatabase(temporary);
	const path = findPath(folder);
	renameSync(temporary, path);
	for (const { name } of listBackups(kind).slice(KEEP)) rmSync(join(folder, name));
	return path;
};

export const keepDaily = (day: string): Promise<string> =>
	keep("daily", (folder) => join(folder, `daily-${day}${EXTENSION}`));

export const keepSafetyCopy = (kind: "before-upgrade" | "before-restore"): Promise<string> =>
	keep(kind, (folder) => unusedPath(folder, `${kind}-${stamp()}`));
