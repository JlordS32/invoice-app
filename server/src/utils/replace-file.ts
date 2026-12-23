import { closeSync, fsyncSync, openSync, renameSync } from "node:fs";
import { dirname } from "node:path";

const TRIES = 20;
const PAUSE_MS = 50;
const HELD_BY_ANOTHER_PROGRAM = ["EPERM", "EACCES", "EBUSY"];

const isWindows = process.platform === "win32";

const flush = (path: string, flags: string): void => {
	const file = openSync(path, flags);
	try {
		fsyncSync(file);
	} finally {
		closeSync(file);
	}
};

const pause = (): void => {
	Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, PAUSE_MS);
};

const isHeld = (err: unknown): boolean =>
	isWindows && HELD_BY_ANOTHER_PROGRAM.includes((err as NodeJS.ErrnoException).code ?? "");

export const replaceFile = (from: string, to: string): void => {
	flush(from, "r+");
	for (let attempt = 1; ; attempt += 1) {
		try {
			renameSync(from, to);
			break;
		} catch (err) {
			if (!isHeld(err) || attempt === TRIES) throw err;
			pause();
		}
	}
	if (!isWindows) flush(dirname(to), "r");
};
