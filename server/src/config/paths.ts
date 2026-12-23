import { existsSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BUNDLE_DIR = "dist-server";
const MIGRATIONS = join("server", "drizzle");

const moduleDir = dirname(fileURLToPath(import.meta.url));

const findRoot = (from: string): string => {
	if (existsSync(join(from, "package.json")) && existsSync(join(from, MIGRATIONS)))
		return from;
	const parent = dirname(from);
	if (parent === from)
		throw new Error("Could not find the Invoice App folder next to the server.");
	return findRoot(parent);
};

export const rootDir = findRoot(moduleDir);
export const isBundle = basename(moduleDir) === BUNDLE_DIR;
export const migrationsDir = join(rootDir, MIGRATIONS);
export const webDir = join(rootDir, "dist");

export const MEMORY_DATABASE = ":memory:";

export const databasePath = (url: string): string =>
	url === MEMORY_DATABASE ? url : resolve(url);
