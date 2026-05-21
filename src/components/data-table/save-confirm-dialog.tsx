import { ArrowRight } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface SaveDiff {
  label: string;
  before: string;
  after: string;
  section?: string;
}

interface SaveConfirmDialogProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  diffs: SaveDiff[];
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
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

export function SaveConfirmDialog({
  open,
  onOpenChange,
  diffs,
  onConfirm,
  title = "Save changes?",
  description = "These updates will replace your saved values.",
  confirmLabel = "Save changes",
}: SaveConfirmDialogProps) {
  const grouped = groupBySection(diffs);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-[560px]">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        <ScrollArea className="max-h-[55vh] -mx-1 pr-2">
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

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{confirmLabel}</AlertDialogAction>
        </AlertDialogFooter>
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
