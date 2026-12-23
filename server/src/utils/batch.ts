import { HttpError } from "@/middlewares/error-handler.js";
import { classifyDbError } from "./db-errors.js";

export type BatchFailureReason =
	| "not_found"
	| "forbidden"
	| "conflict"
	| "internal";

export interface BatchResult {
	updated: string[];
	failed: Array<{ id: string; reason: BatchFailureReason }>;
}

const reasonFromError = (err: unknown): BatchFailureReason => {
	if (err instanceof HttpError) {
		if (err.status === 404 || err.code.endsWith("_not_found"))
			return "not_found";
		if (err.status === 403) return "forbidden";
		if (err.status === 409 || (err.status >= 400 && err.status < 500))
			return "conflict";
		return "internal";
	}
	return classifyDbError(err);
};

// Run `op(id)` per id. Each call is independent - one failure never blocks
// the others. `op` is expected to throw `HttpError` for known states (404 ->
// not_found, 4xx -> conflict) or any SQLite error (constraint -> conflict,
// else internal). On success, the id lands in `updated`.
export const runBatch = (
	ids: string[],
	op: (id: string) => void,
): BatchResult => {
	const updated: string[] = [];
	const failed: BatchResult["failed"] = [];
	for (const id of ids) {
		try {
			op(id);
			updated.push(id);
		} catch (err) {
			failed.push({ id, reason: reasonFromError(err) });
		}
	}
	return { updated, failed };
};
