import { createWriteStream, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { Transform, type Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { closeDatabase, databaseFile, db, makePrivate, openDatabase } from "@/db/client";
import { sessions } from "@/db/schema";
import { isAnythingSending } from "@/features/invoices";
import { errors } from "@/utils/errors";
import { newToken } from "@/utils/id";
import { copyDatabase, dataFolder, keepCopy, TEMPORARY_PREFIX } from "./backups.files";
import { backupsService } from "./backups.service";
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

const temporaryPath = (): string =>
	join(dataFolder(), `${TEMPORARY_PREFIX}${newToken()}.db`);

const removeDatabase = (path: string): void => {
	for (const suffix of ["", "-wal", "-shm", "-journal"]) rmSync(path + suffix, { force: true });
};

const swapIn = (incoming: string, current: string): void => {
	const kept = db.select().from(sessions).all();
	const aside = `${incoming}.aside`;
	closeDatabase();
	renameSync(current, aside);
	try {
		renameSync(incoming, current);
		openDatabase();
		db.delete(sessions).run();
		if (kept.length > 0) db.insert(sessions).values(kept).run();
	} catch (err) {
		closeDatabase();
		removeDatabase(current);
		renameSync(aside, current);
		openDatabase();
		throw err;
	}
	removeDatabase(aside);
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
		await keepCopy("before-restore");
		if (isAnythingSending()) throw errors.workspaceBusy();
		swapIn(incoming, current);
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
