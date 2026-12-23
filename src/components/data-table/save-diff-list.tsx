import { ArrowRight } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { groupBy } from "@/lib/group-by";
import type { SaveDiff } from "./save-diff";

const UNGROUPED = "";

export function SaveDiffList({ diffs }: { diffs: SaveDiff[] }) {
  const grouped = groupBy(diffs, (diff) => diff.section ?? UNGROUPED);
  return (
    <ScrollArea className="-mx-1 pr-2 [&>[data-slot=scroll-area-viewport]]:max-h-[50dvh]">
      <div className="flex flex-col gap-4 px-1">
        {[...grouped].map(([section, rows]) => (
          <DiffSection key={section} heading={section} rows={rows} />
        ))}
      </div>
    </ScrollArea>
  );
}

function DiffSection({ heading, rows }: { heading: string; rows: SaveDiff[] }) {
  return (
    <section className="flex flex-col gap-2">
      {heading !== UNGROUPED && (
        <h3 className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
          {heading}
        </h3>
      )}
      <ul className="flex flex-col rounded-xl border border-hairline bg-muted/25">
        {rows.map((row) => (
          <li
            key={row.label}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 text-sm not-last:border-b not-last:border-hairline"
          >
            <span className="text-foreground/80">{row.label}</span>
            <span className="flex min-w-0 flex-1 items-center justify-end gap-2 text-right">
              <span className="line-clamp-2 text-muted-foreground line-through wrap-anywhere">
                {row.before}
              </span>
              <ArrowRight aria-label="becomes" className="size-3 shrink-0 text-muted-foreground" />
              <span className="line-clamp-3 font-medium text-foreground wrap-anywhere">
                {row.after}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
