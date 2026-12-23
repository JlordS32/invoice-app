import type Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { migrationsDir } from "@/config/paths";

export const MIGRATIONS_TABLE = "__drizzle_migrations";

export const hasTable = (sqlite: Database.Database, name: string): boolean =>
	sqlite
		.prepare("select 1 from sqlite_master where type = 'table' and name = ?")
		.get(name) !== undefined;

export const knownMigrations = () => readMigrationFiles({ migrationsFolder: migrationsDir });

const latestKnown = (): number => Math.max(...knownMigrations().map((m) => m.folderMillis));

export const latestApplied = (sqlite: Database.Database): number => {
	if (!hasTable(sqlite, MIGRATIONS_TABLE)) return 0;
	const row = sqlite
		.prepare(`select max(created_at) as latest from ${MIGRATIONS_TABLE}`)
		.get() as { latest: number | null };
	return Number(row.latest ?? 0);
};

const isManaged = (sqlite: Database.Database): boolean => latestApplied(sqlite) > 0;

export const isFromNewerVersion = (sqlite: Database.Database): boolean =>
	latestApplied(sqlite) > latestKnown();

export const needsUpgrade = (sqlite: Database.Database): boolean =>
	isManaged(sqlite) && latestApplied(sqlite) < latestKnown();

export const runMigrations = (sqlite: Database.Database): void => {
	sqlite.pragma("foreign_keys = OFF");
	try {
		migrate(drizzle(sqlite), { migrationsFolder: migrationsDir });
		const broken = sqlite.pragma("foreign_key_check") as unknown[];
		if (broken.length > 0)
			throw new Error(`${broken.length} rows point at records that are missing.`);
	} finally {
		sqlite.pragma("foreign_keys = ON");
	}
};
