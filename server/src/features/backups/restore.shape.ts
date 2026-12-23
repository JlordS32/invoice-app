import Database from "better-sqlite3";
import { knownMigrations, latestApplied, MIGRATIONS_TABLE, runMigrations } from "@/db/migrate";
import { errors } from "@/utils/errors";

interface SchemaRow {
	type: string;
	name: string;
	owner: string;
	statement: string;
}

const STATISTICS = [
	"CREATE TABLE sqlite_stat1(tbl,idx,stat)",
	"CREATE TABLE sqlite_stat4(tbl,idx,neq,nlt,ndlt,sample)",
];

const plainSql = (statement: string): string =>
	statement.replace(/["`]/g, "").replace(/\s+/g, " ").trim();

const schemaRows = (sqlite: Database.Database): SchemaRow[] =>
	(
		sqlite
			.prepare(
				`select type, name, tbl_name as owner, coalesce(sql, '') as statement
				 from sqlite_master order by type, name`,
			)
			.all() as SchemaRow[]
	)
		.map((row) => ({ ...row, statement: plainSql(String(row.statement)) }))
		.filter(({ statement }) => !STATISTICS.includes(statement));

const inMemory = <T>(use: (sqlite: Database.Database) => T): T => {
	const sqlite = new Database(":memory:");
	try {
		return use(sqlite);
	} finally {
		sqlite.close();
	}
};

const migrationsTable = (rows: SchemaRow[]): SchemaRow[] =>
	rows.filter(({ owner }) => owner === MIGRATIONS_TABLE);

const layoutOf = (rows: SchemaRow[]): SchemaRow[] =>
	rows.filter(({ owner }) => owner !== MIGRATIONS_TABLE);

const expectedMigrationsTable = (): SchemaRow[] =>
	inMemory((sqlite) => {
		runMigrations(sqlite);
		return migrationsTable(schemaRows(sqlite));
	});

const expectedLayout = (version: number): SchemaRow[] =>
	inMemory((sqlite) => {
		sqlite.pragma("foreign_keys = OFF");
		for (const { folderMillis, sql } of knownMigrations())
			if (folderMillis <= version) for (const statement of sql) sqlite.exec(statement);
		return layoutOf(schemaRows(sqlite));
	});

const isSame = (a: SchemaRow[], b: SchemaRow[]): boolean => JSON.stringify(a) === JSON.stringify(b);

export const assertKnownShape = (sqlite: Database.Database): void => {
	const rows = schemaRows(sqlite);
	if (!isSame(migrationsTable(rows), expectedMigrationsTable())) throw errors.notABackup();
	const versions = knownMigrations().map(({ folderMillis }) => folderMillis);
	const version = latestApplied(sqlite);
	if (version > Math.max(...versions)) throw errors.backupTooNew();
	if (!versions.includes(version) || !isSame(layoutOf(rows), expectedLayout(version)))
		throw errors.notABackup();
};
