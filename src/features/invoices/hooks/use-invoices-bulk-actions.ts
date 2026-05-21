import { toast } from "sonner";
import { showApiError } from "@/lib/api-error";
import {
  summarizeBatchFailures,
  type BatchResult,
} from "@/lib/batch-result";
import { useBatchArchiveInvoices } from "../api/use-batch-archive-invoices";
import { useBatchUnarchiveInvoices } from "../api/use-batch-unarchive-invoices";
import { useBatchDeleteInvoices } from "../api/use-batch-delete-invoices";

interface RunBatchOpts {
  ids: string[];
  verb: string;
  pastVerb: string;
  mutate: (ids: string[]) => Promise<BatchResult>;
  onSuccess?: () => void;
}

const noun = (n: number) => (n === 1 ? "invoice" : "invoices");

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
      toast.warning(`Some invoices couldn't be ${pastVerb.toLowerCase()}.`, {
        description: summary,
      });
    }
  } catch (err) {
    showApiError(err);
  }
};

interface UseInvoicesBulkActionsOpts {
  clearSelection: () => void;
}

export const useInvoicesBulkActions = ({
  clearSelection,
}: UseInvoicesBulkActionsOpts) => {
  const batchArchive = useBatchArchiveInvoices();
  const batchUnarchive = useBatchUnarchiveInvoices();
  const batchDelete = useBatchDeleteInvoices();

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
      verb: "Delete",
      pastVerb: "Deleted",
      mutate: (next) => batchDelete.mutateAsync(next),
      onSuccess: clearSelection,
    });

  return { handleBulkArchive, handleBulkUnarchive, handleBulkDelete };
};
