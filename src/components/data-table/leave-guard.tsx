import { useEffect, useState } from "react";
import { useBlocker } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { SaveDiff } from "./save-confirm-dialog";

interface LeaveGuardProps {
  when: boolean;
  diffs: SaveDiff[];
  onSave: () => void;
  onDiscard: () => void;
}

const UNGROUPED = "__ungrouped__";

function groupBySection(diffs: SaveDiff[]): Array<[string, SaveDiff[]]> {
  const map = new Map<string, SaveDiff[]>();
  for (const diff of diffs) {
    const key = diff.section ?? UNGROUPED;
    const bucket = map.get(key);
    if (bucket) {
      bucket.push(diff);
    } else {
      map.set(key, [diff]);
    }
  }
  return Array.from(map.entries());
}

export function LeaveGuard({ when, diffs, onSave, onDiscard }: LeaveGuardProps) {
  const blocker = useBlocker(when);
  const [browserHandled, setBrowserHandled] = useState(false);

  useEffect(() => {
    if (!when) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [when]);

  const open = blocker.state === "blocked" && !browserHandled;
  const grouped = groupBySection(diffs);

  const close = () => blocker.reset?.();
  const handleSave = () => {
    onSave();
    setBrowserHandled(true);
    requestAnimationFrame(() => {
      blocker.proceed?.();
      setBrowserHandled(false);
    });
  };
  const handleDiscard = () => {
    onDiscard();
    setBrowserHandled(true);
    requestAnimationFrame(() => {
      blocker.proceed?.();
      setBrowserHandled(false);
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={(next) => { if (!next) close(); }}>
      <AlertDialogContent className="max-w-[560px]">
        <AlertDialogHeader>
          <AlertDialogTitle>Leave with unsaved changes?</AlertDialogTitle>
          <AlertDialogDescription>
            You have {diffs.length} unsaved {diffs.length === 1 ? "change" : "changes"}.
            Save them, discard them, or stay on this page.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <ScrollArea className="max-h-[40vh] -mx-1 pr-2">
          <div className="flex flex-col gap-4 px-1">
            {grouped.map(([section, rows]) => (
              <DiffSection
                key={section}
                heading={section === UNGROUPED ? undefined : section}
                rows={rows}
              />
            ))}
          </div>
        </ScrollArea>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" className="rounded-full" onClick={close}>
            Stay on page
          </Button>
          <Button
            variant="destructive"
            className="rounded-full"
            onClick={handleDiscard}
          >
            Discard changes
          </Button>
          <Button className="rounded-full" onClick={handleSave}>
            Save changes
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function DiffSection({ heading, rows }: { heading?: string; rows: SaveDiff[] }) {
  return (
    <section className="flex flex-col gap-2">
      {heading && (
        <h4 className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
          {heading}
        </h4>
      )}
      <ul className="flex flex-col rounded-xl border border-hairline bg-muted/25">
        {rows.map((row, idx) => (
          <li
            key={`${row.label}-${idx}`}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 text-sm not-last:border-b not-last:border-hairline"
          >
            <span className="text-foreground/80">{row.label}</span>
            <span className="flex flex-1 items-center justify-end gap-2 text-right">
              <span className="text-muted-foreground line-through decoration-muted-foreground/60">
                {row.before}
              </span>
              <ArrowRight
                aria-hidden
                className="size-3 shrink-0 text-muted-foreground"
              />
              <span className="font-medium text-foreground">{row.after}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
