import { useState } from "react";
import { toast } from "sonner";
import type { BatchResult, InvoiceSummary } from "@shared/contract";
import { summarizeBatchFailures } from "@/lib/batch-result";
import { TOAST_WITH_ACTION_MS } from "@/lib/toast-time";
import {
  useBatchArchiveInvoices,
  useBatchDeleteInvoices,
  useBatchUnarchiveInvoices,
} from "../api/invoices";
import { countOf } from "../utils/count-of";

const reportFailures = ({ failed }: BatchResult) => {
  const reasons = summarizeBatchFailures(failed);
  if (reasons) toast.warning("Some invoices were not changed.", { description: reasons });
};

export const useBulkActions = (selected: InvoiceSummary[], clear: () => void) => {
  const archive = useBatchArchiveInvoices();
  const unarchive = useBatchUnarchiveInvoices();
  const remove = useBatchDeleteInvoices();
  const [isConfirming, setIsConfirming] = useState(false);
  const drafts = selected.filter((invoice) => invoice.status === "draft");
  const skipped = selected.length - drafts.length;

  const setArchived = (ids: string[], archived: boolean) => {
    const [mutation, done] = archived ? [archive, "archived"] : [unarchive, "active again"];
    mutation.mutate(ids, {
      onSuccess: (result) => {
        clear();
        reportFailures(result);
        if (result.updated.length === 0) return;
        toast.success(`${countOf(result.updated.length, "invoice")} ${done}.`, {
          duration: TOAST_WITH_ACTION_MS,
          action: { label: "Undo", onClick: () => setArchived(result.updated, !archived) },
        });
      },
    });
  };

  const deleteDrafts = () =>
    remove.mutate(
      drafts.map((invoice) => invoice.id),
      {
        onSettled: () => setIsConfirming(false),
        onSuccess: (result) => {
          clear();
          reportFailures(result);
          if (result.updated.length === 0) return;
          toast.success(`${countOf(result.updated.length, "draft")} deleted.`, {
            description:
              skipped > 0 ? `${countOf(skipped, "issued invoice")} skipped.` : undefined,
          });
        },
      },
    );

  return {
    drafts,
    skipped,
    setArchived: (archived: boolean) =>
      setArchived(
        selected.map((invoice) => invoice.id),
        archived,
      ),
    askDelete: () => setIsConfirming(true),
    deleteDrafts,
    isConfirming,
    stopConfirming: () => setIsConfirming(false),
    isDeleting: remove.isPending,
  };
};
