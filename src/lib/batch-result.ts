import type { BatchFailReason, BatchResult } from "@shared/contract";
import { http } from "./http";

const BATCH_SIZE = 100;

const REASON_LABELS: Record<BatchFailReason, string> = {
  not_found: "no longer exist",
  forbidden: "not allowed",
  conflict: "can't be changed that way",
  internal: "failed unexpectedly",
};

export const runBatch = async (path: string, ids: string[]): Promise<BatchResult> => {
  const result: BatchResult = { updated: [], failed: [] };
  for (let i = 0; i < ids.length; i += BATCH_SIZE) {
    const part = await http.post<BatchResult>(path, { ids: ids.slice(i, i + BATCH_SIZE) });
    result.updated.push(...part.updated);
    result.failed.push(...part.failed);
  }
  return result;
};

export const summarizeBatchFailures = (failed: BatchResult["failed"]): string | null => {
  if (failed.length === 0) return null;
  const counts = new Map<BatchFailReason, number>();
  failed.forEach((f) => counts.set(f.reason, (counts.get(f.reason) ?? 0) + 1));
  return [...counts].map(([reason, n]) => `${n} ${REASON_LABELS[reason]}`).join(", ");
};
