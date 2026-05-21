import { toast } from "sonner";
import { showApiError } from "@/lib/api-error";
import {
  summarizeBatchFailures,
  type BatchResult,
} from "@/lib/batch-result";
import { useBatchArchiveClients } from "../api/use-batch-archive-clients";
import { useBatchUnarchiveClients } from "../api/use-batch-unarchive-clients";
import { useBatchDeleteClients } from "../api/use-batch-delete-clients";

interface RunBatchOpts {
  ids: string[];
  verb: string;
  pastVerb: string;
  mutate: (ids: string[]) => Promise<BatchResult>;
  onSuccess?: () => void;
}

const noun = (n: number) => (n === 1 ? "client" : "clients");

const runBatch = async ({
  ids,
  verb,
  pastVerb,
  mutate,
  onSuccess,
}: RunBatchOpts) => {
  if (ids.length === 0) return;
  if (!window.confirm(`${verb} ${ids.length} ${noun(ids.length)}?`)) return;
  try {
    const result = await mutate(ids);
    onSuccess?.();
    if (result.updated.length > 0) {
      toast.success(
        `${pastVerb} ${result.updated.length} ${noun(result.updated.length)}.`,
      );
    }
    const summary = summarizeBatchFailures(result.failed);
    if (summary) {
      toast.warning(`Some clients couldn't be ${pastVerb.toLowerCase()}.`, {
        description: summary,
      });
    }
  } catch (err) {
    showApiError(err);
  }
};

interface UseClientsBulkActionsOpts {
  clearSelection: () => void;
}

export const useClientsBulkActions = ({
  clearSelection,
}: UseClientsBulkActionsOpts) => {
  const batchArchive = useBatchArchiveClients();
  const batchUnarchive = useBatchUnarchiveClients();
  const batchDelete = useBatchDeleteClients();

  const handleBulkArchive = (ids: string[]) =>
    runBatch({
      ids,
      verb: "Archive",
      pastVerb: "Archived",
      mutate: (next) => batchArchive.mutateAsync(next),
      onSuccess: clearSelection,
    });

  const handleBulkUnarchive = (ids: string[]) =>
    runBatch({
      ids,
      verb: "Unarchive",
      pastVerb: "Unarchived",
      mutate: (next) => batchUnarchive.mutateAsync(next),
      onSuccess: clearSelection,
    });

  const handleBulkDelete = (ids: string[]) =>
    runBatch({
      ids,
      verb: "Permanently delete",
      pastVerb: "Deleted",
      mutate: (next) => batchDelete.mutateAsync(next),
      onSuccess: clearSelection,
    });

  return { handleBulkArchive, handleBulkUnarchive, handleBulkDelete };
};
