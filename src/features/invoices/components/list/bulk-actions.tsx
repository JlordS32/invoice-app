import { Archive, ArchiveRestore, Trash2 } from "lucide-react";
import type { InvoiceSummary } from "@shared/contract";
import { BulkBar, ConfirmDialog, type BulkBarAction } from "@/components/data-table";
import { useBulkActions } from "../../hooks/use-bulk-actions";
import { countOf } from "../../utils/count-of";

interface BulkActionsProps {
  selected: InvoiceSummary[];
  isArchive: boolean;
  onClear: () => void;
}

export function BulkActions({ selected, isArchive, onClear }: BulkActionsProps) {
  const bulk = useBulkActions(selected, onClear);
  const draftCount = bulk.drafts.length;
  const actions: BulkBarAction[] = [
    isArchive
      ? { label: "Unarchive", icon: ArchiveRestore, onClick: () => bulk.setArchived(false) }
      : { label: "Archive", icon: Archive, onClick: () => bulk.setArchived(true) },
  ];
  if (draftCount > 0) {
    actions.push({
      label: bulk.skipped > 0 ? `Delete ${countOf(draftCount, "draft")}` : "Delete",
      icon: Trash2,
      variant: "destructive",
      onClick: bulk.askDelete,
    });
  }
  return (
    <>
      <BulkBar count={selected.length} itemLabel="invoice" onClear={onClear} actions={actions} />
      <ConfirmDialog
        open={bulk.isConfirming}
        onOpenChange={(open) => !open && bulk.stopConfirming()}
        title={`Delete ${countOf(draftCount, "draft")}?`}
        body={
          bulk.skipped > 0
            ? `Only drafts can be deleted, so ${countOf(bulk.skipped, "issued invoice")} will be skipped. Deleted drafts can't be brought back.`
            : "Deleted drafts can't be brought back."
        }
        confirmLabel="Delete"
        destructive
        pending={bulk.isDeleting}
        onConfirm={bulk.deleteDrafts}
      />
    </>
  );
}
