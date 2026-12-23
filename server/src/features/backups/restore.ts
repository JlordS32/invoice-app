import { createWriteStream, existsSync, rmSync, statSync } from "node:fs";
import { Transform, type Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { closeDatabase, databaseFile, makePrivate, openDatabase } from "@/db/client";
import { isAnythingSending } from "@/features/invoices";
import { errors } from "@/utils/errors";
import { replaceFile } from "@/utils/replace-file";
import {
	copyDatabase,
	exclusively,
	keepSafetyCopy,
	removeDatabase,
	temporaryPath,
} from "./backups.files";
import { backupsService } from "./backups.service";
import { carryOver } from "./restore.carry";
import { checkAndUpgrade } from "./restore.check";

const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;

let restoring = false;

const atMost = (limit: number): Transform => {
	let received = 0;
	return new Transform({
		transform(chunk: Buffer, _encoding, done) {
			received += chunk.length;
			done(received > limit ? errors.tooLarge() : null, chunk);
		},
	});
};

const closeFiles = (current: string): void => {
	closeDatabase();
	const log = `${current}-wal`;
	if (existsSync(log) && statSync(log).size > 0) throw errors.databaseOpenElsewhere();
	rmSync(log, { force: true });
	rmSync(`${current}-shm`, { force: true });
};

const swapIn = (incoming: string, current: string): void => {
	carryOver(incoming);
	try {
		closeFiles(current);
		replaceFile(incoming, current);
	} finally {
		openDatabase();
	}
};

const assertIdle = (): void => {
	if (restoring || isAnythingSending() || backupsService.isCopying())
		throw errors.workspaceBusy();
};

export const restoreDatabase = async (upload: Readable, length: number): Promise<void> => {
	const current = databaseFile();
	if (!current) throw errors.backupUnavailable();
	if (length > MAX_UPLOAD_BYTES) throw errors.tooLarge();
	assertIdle();
	restoring = true;
	const incoming = temporaryPath();
	try {
		makePrivate(incoming);
		await pipeline(upload, atMost(MAX_UPLOAD_BYTES), createWriteStream(incoming));
		checkAndUpgrade(incoming);
		await keepSafetyCopy("before-restore");
		await exclusively(() => {
			if (isAnythingSending()) throw errors.workspaceBusy();
			swapIn(incoming, current);
		});
	} finally {
		restoring = false;
		removeDatabase(incoming);
	}
};

export const withDownload = async (use: (path: string) => Promise<void>): Promise<void> => {
	const path = temporaryPath();
	try {
		await copyDatabase(path);
		await use(path);
	} finally {
		removeDatabase(path);
	}
};
