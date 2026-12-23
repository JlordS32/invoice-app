import type { RecurringDto } from "@shared/contract";
import { ConfirmDialog } from "@/components/data-table";
import { draftsText, dueNow } from "../utils/next-date";

export interface PendingConfirm {
  kind: "delete" | "resume";
  repeat: RecurringDto;
}

interface RepeatConfirmProps {
  confirming: PendingConfirm;
  today: string;
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function RepeatConfirm(props: RepeatConfirmProps) {
  const { confirming, today, isPending, onConfirm, onCancel } = props;
  const { kind, repeat } = confirming;
  const due = dueNow(repeat, today);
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
          body: `${draftsText(due)} will be made right away, ${due.most > 1 ? "one for each date" : "for the date"} that passed. To skip ${due.most > 1 ? "them" : "it"}, edit the next date first.`,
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
