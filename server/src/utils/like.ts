import { sql, type SQL, type SQLWrapper } from "drizzle-orm";

export const contains = (column: SQLWrapper, text: string): SQL =>
	sql`${column} like ${`%${text.replace(/[\\%_]/g, "\\$&")}%`} escape '\\'`;
