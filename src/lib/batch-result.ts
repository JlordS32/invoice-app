export interface BatchRequest {
  ids: string[];
}

export type BatchFailReason =
  | "not_found"
  | "forbidden"
  | "conflict"
  | "internal";

export interface BatchFailure {
  id: string;
  reason: BatchFailReason;
}

export interface BatchResult {
  updated: string[];
  failed: BatchFailure[];
}

const REASON_LABELS: Record<BatchFailReason, string> = {
  not_found: "no longer exist",
  forbidden: "not allowed",
  conflict: "still in use",
  internal: "failed unexpectedly",
};

export const summarizeBatchFailures = (
  failed: BatchFailure[],
): string | null => {
  if (failed.length === 0) return null;
  const counts = failed.reduce<Record<string, number>>((acc, f) => {
    acc[f.reason] = (acc[f.reason] ?? 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts)
    .map(([reason, n]) => `${n} ${REASON_LABELS[reason as BatchFailReason] ?? reason}`)
    .join(", ");
};
