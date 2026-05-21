export type BatchFailureReason =
	| "not_found"
	| "forbidden"
	| "conflict"
	| "internal";

export interface BatchResult {
	updated: string[];
	failed: Array<{ id: string; reason: BatchFailureReason }>;
}

export const partitionByExistence = (
	requested: string[],
	existing: Set<string>,
): { found: string[]; missing: string[] } => {
	const found: string[] = [];
	const missing: string[] = [];
	for (const id of requested) (existing.has(id) ? found : missing).push(id);
	return { found, missing };
};
