import type { BatchFailureReason } from "./batch.js";

// Map a thrown SQLite error to the batch `failed.reason` enum so callers can
// keep partial-success semantics. FK / unique / check violations are
// `conflict` (the client could fix by removing related rows or changing
// input); anything else is `internal` (server problem).

interface SqliteError {
	code?: string;
}

export const classifyDbError = (err: unknown): BatchFailureReason => {
	const code = (err as SqliteError | undefined)?.code ?? "";
	if (code.startsWith("SQLITE_CONSTRAINT")) return "conflict";
	return "internal";
};
