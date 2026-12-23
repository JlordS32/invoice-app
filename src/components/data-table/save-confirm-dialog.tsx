import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { focusErrorNow } from "@/components/form";
import { Button } from "@/components/ui/button";
import type { SaveDiff } from "./save-diff";
import { SaveDiffList } from "./save-diff-list";

interface SaveConfirmDialogProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  diffs: SaveDiff[];
  onConfirm: () => void;
  saving?: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
}

export function SaveConfirmDialog({
  open,
  onOpenChange,
  diffs,
  onConfirm,
  saving = false,
  title = "Save changes?",
  description = "These updates will replace your saved values.",
  confirmLabel = "Save changes",
}: SaveConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        className="max-w-[560px]"
        onCloseAutoFocus={(event) => {
          if (focusErrorNow()) event.preventDefault();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <SaveDiffList diffs={diffs} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
          <Button onClick={onConfirm} busy={saving}>
            {saving ? "Saving..." : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
