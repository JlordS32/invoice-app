import type { RecurringDto } from "@shared/contract";
import { ConfirmDialog } from "@/components/data-table";

export interface PendingConfirm {
  kind: "delete" | "resume";
  repeat: RecurringDto;
}

interface RepeatConfirmProps {
  confirming: PendingConfirm;
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function RepeatConfirm({ confirming, isPending, onConfirm, onCancel }: RepeatConfirmProps) {
  const { kind, repeat } = confirming;
  const text =
    kind === "delete"
      ? {
          title: "Delete this repeat invoice?",
          body: `No more drafts are made for ${repeat.clientName}. Invoices it already made stay. This can't be undone.`,
          confirmLabel: "Delete",
          destructive: true,
        }
      : {
          title: "Resume and catch up?",
          body: "Some dates passed while it was paused. A draft is made for each of them right away. To skip them, edit the next date first.",
          confirmLabel: "Resume",
          destructive: false,
        };
  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onCancel()}
      pending={isPending}
      onConfirm={onConfirm}
      {...text}
    />
  );
}
