import { sql, type SQL, type SQLWrapper } from "drizzle-orm";

export const FOLD_FUNCTION = "fold";

export const fold = (text: string): string => text.normalize("NFC").toLowerCase();

export const contains = (column: SQLWrapper, text: string): SQL =>
	sql`instr(${sql.raw(FOLD_FUNCTION)}(${column}), ${fold(text)}) > 0`;
