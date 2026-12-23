import { useEffect, useRef } from "react";
import { groupBy } from "@/lib/group-by";
import { cn } from "@/lib/utils";
import type { SearchResult } from "../utils/results";
import { optionId, RESULTS_ID } from "../constants/ids";

interface SearchResultsProps {
  results: SearchResult[];
  activeId?: string;
  emptyText: string;
  notice?: string;
  onHover: (id: string) => void;
  onOpen: (to: string) => void;
}

export function SearchResults({
  results,
  activeId,
  emptyText,
  notice,
  onHover,
  onOpen,
}: SearchResultsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const groups = [...groupBy(results, (r) => r.group)];

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  return (
    <div className="min-h-0 overflow-y-auto p-2">
      {notice && <p className="px-3 py-2 text-xs text-status-overdue-fg">{notice}</p>}
      <p role="status" className={cn(results.length > 0 ? "sr-only" : "px-3 py-8 text-center text-sm text-muted-foreground")}>
        {results.length > 0 ? `${results.length} results` : emptyText}
      </p>
      <div ref={listRef} id={RESULTS_ID} role="listbox" aria-label="Search results">
        {groups.map(([group, items]) => (
          <div key={group} role="group" aria-label={group} className="pb-1">
            <div
              aria-hidden
              className="px-3 pt-2 pb-1 font-mono text-[11px] tracking-wider text-muted-foreground uppercase"
            >
              {group}
            </div>
            {items.map((item) => (
              <div
                key={item.id}
                id={optionId(item.id)}
                role="option"
                aria-selected={item.id === activeId}
                onMouseMove={() => item.id !== activeId && onHover(item.id)}
                onClick={() => onOpen(item.to)}
                className={cn(
                  "flex min-h-10 cursor-pointer flex-col justify-center rounded-lg px-3 py-1.5 pointer-coarse:min-h-11",
                  item.id === activeId && "bg-surface-hover",
                )}
              >
                <span className="truncate text-sm font-medium">{item.label}</span>
                {item.detail && (
                  <span className="truncate text-xs text-ink-2">{item.detail}</span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
