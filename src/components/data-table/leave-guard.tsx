import { useEffect, useState } from "react";
import { useBlocker } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { SaveDiff } from "./save-diff";
import { SaveDiffList } from "./save-diff-list";

interface LeaveGuardProps {
  when: boolean;
  diffs: SaveDiff[];
  onSave: () => Promise<boolean> | boolean;
  onDiscard: () => void;
}

export function LeaveGuard({ when, diffs, onSave, onDiscard }: LeaveGuardProps) {
  const [saving, setSaving] = useState(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!when) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [when]);

  const stay = () => blocker.reset?.();
  const saveAndLeave = async () => {
    setSaving(true);
    const saved = await onSave();
    setSaving(false);
    if (saved) blocker.proceed?.();
    else stay();
  };
  const discardAndLeave = () => {
    onDiscard();
    blocker.proceed?.();
  };

  return (
    <AlertDialog open={blocker.state === "blocked"} onOpenChange={(next) => !next && stay()}>
      <AlertDialogContent className="max-w-[560px]">
        <AlertDialogHeader>
          <AlertDialogTitle>Leave with unsaved changes?</AlertDialogTitle>
          <AlertDialogDescription>
            You have {diffs.length} unsaved {diffs.length === 1 ? "change" : "changes"}. Save them,
            discard them, or stay on this page.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <SaveDiffList diffs={diffs} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={stay} disabled={saving}>
            Stay on page
          </Button>
          <Button variant="destructive" onClick={discardAndLeave} disabled={saving}>
            Discard changes
          </Button>
          <Button onClick={saveAndLeave} disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
