import { useState } from "react";
import { toast } from "sonner";
import { summarizeBatchFailures } from "@/lib/batch-result";
import {
  useBatchArchiveClients,
  useBatchDeleteClients,
  useBatchUnarchiveClients,
} from "../api/clients";

export type BulkAction = "archive" | "unarchive" | "delete";

interface BulkCopy {
  confirm: string;
  done: string;
  body: string;
  failedHint?: string;
}

const COPY: Record<BulkAction, BulkCopy> = {
  archive: {
    confirm: "Archive",
    done: "Archived",
    body: "They move to the Archived list. Their invoices stay as they are.",
  },
  unarchive: { confirm: "Unarchive", done: "Restored", body: "They go back to your active list." },
  delete: {
    confirm: "Delete",
    done: "Deleted",
    body: "This can't be undone. Clients who have invoices are kept. Archive those instead.",
    failedHint: "Clients with invoices can't be deleted. Archive them instead.",
  },
};

export const nounFor = (n: number) => `${n} ${n === 1 ? "client" : "clients"}`;

export const useClientsBulkActions = (clearSelection: () => void) => {
  const [pendingAction, setPendingAction] = useState<BulkAction | null>(null);
  const mutations = {
    archive: useBatchArchiveClients(),
    unarchive: useBatchUnarchiveClients(),
    delete: useBatchDeleteClients(),
  };

  const run = async (ids: string[]) => {
    if (!pendingAction) return;
    const copy = COPY[pendingAction];
    try {
      const { updated, failed } = await mutations[pendingAction].mutateAsync(ids);
      if (updated.length > 0) toast.success(`${copy.done} ${nounFor(updated.length)}`);
      if (failed.length > 0) {
        toast.warning(`${nounFor(failed.length)} could not be changed`, {
          description: copy.failedHint ?? summarizeBatchFailures(failed),
        });
      }
      clearSelection();
    } finally {
      setPendingAction(null);
    }
  };

  return {
    ask: setPendingAction,
    cancel: () => setPendingAction(null),
    run,
    pendingAction,
    copy: pendingAction ? COPY[pendingAction] : null,
    isPending: Object.values(mutations).some((m) => m.isPending),
  };
};
