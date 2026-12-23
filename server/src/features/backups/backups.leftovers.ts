import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { databaseFile } from "@/db/client";
import { log } from "@/utils/log";
import { replaceFile } from "@/utils/replace-file";
import { backupFolder, dataFolder } from "./backups.files";
import { isDatabase } from "./backups.header";

const TEMPORARY = /^tmp-[\w-]{43}\.db(\.aside)?(-wal|-shm|-journal)?$/;
const ASIDE = /^tmp-[\w-]{43}\.db\.aside$/;

const isFilled = (path: string): boolean => existsSync(path) && statSync(path).size > 0;

const newestFirst = (a: string, b: string): number => statSync(b).mtimeMs - statSync(a).mtimeMs;

export const recoverDatabase = (): void => {
	const file = databaseFile();
	if (!file || isFilled(file) || !existsSync(dirname(file))) return;
	const folder = dirname(file);
	const [aside] = readdirSync(folder)
		.filter((name) => ASIDE.test(name))
		.map((name) => join(folder, name))
		.filter(isDatabase)
		.sort(newestFirst);
	if (!aside) return;
	replaceFile(aside, file);
	log.info("[db] A restore was cut off, so the database from before it is back in place.");
};

export const removeLeftovers = (): void => {
	if (!databaseFile()) return;
	for (const folder of [dataFolder(), backupFolder()])
		for (const name of readdirSync(folder))
			if (TEMPORARY.test(name)) rmSync(join(folder, name), { force: true });
};
