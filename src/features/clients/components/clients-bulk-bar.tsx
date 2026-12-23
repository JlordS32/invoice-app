import { Archive, ArchiveRestore, Trash2 } from "lucide-react";
import { BulkBar, ConfirmDialog, type ArchiveBucket } from "@/components/data-table";
import { nounFor, useClientsBulkActions } from "../hooks/use-clients-bulk-actions";

interface ClientsBulkBarProps {
  selected: Set<string>;
  bucket: ArchiveBucket;
  onClear: () => void;
}

export function ClientsBulkBar({ selected, bucket, onClear }: ClientsBulkBarProps) {
  const bulk = useClientsBulkActions(onClear);
  const archived = bucket === "archived";
  const count = nounFor(selected.size);

  return (
    <>
      <BulkBar
        count={selected.size}
        itemLabel="client"
        onClear={onClear}
        actions={[
          {
            label: archived ? "Unarchive" : "Archive",
            icon: archived ? ArchiveRestore : Archive,
            onClick: () => bulk.ask(archived ? "unarchive" : "archive"),
          },
          {
            label: "Delete",
            icon: Trash2,
            variant: "destructive",
            onClick: () => bulk.ask("delete"),
          },
        ]}
      />
      <ConfirmDialog
        open={bulk.copy !== null}
        onOpenChange={bulk.cancel}
        title={`${bulk.copy?.confirm ?? ""} ${count}?`}
        body={bulk.copy?.body}
        confirmLabel={`${bulk.copy?.confirm ?? ""} ${count}`}
        destructive={bulk.pendingAction === "delete"}
        pending={bulk.isPending}
        onConfirm={() => bulk.run([...selected])}
      />
    </>
  );
}
