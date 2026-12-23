import { RowCheck } from "@/components/data-table";
import type { Selection } from "../../hooks/use-selection";

interface SelectionLineProps {
  selection: Selection;
  pageCount: number;
  totalCount: number;
}

export function SelectionLine({ selection, pageCount, totalCount }: SelectionLineProps) {
  const hasMore = totalCount > pageCount;
  const allSelected = selection.selected.size === totalCount;
  const scope = hasMore ? "this page" : "all";
  return (
    <div className="flex min-h-6 flex-wrap items-center gap-x-4 gap-y-1 px-1 text-[13px] text-muted-foreground">
      <span className="flex items-center gap-2.5">
        <RowCheck
          checked={selection.isPageSelected}
          indeterminate={selection.isPagePartial}
          onToggle={selection.togglePage}
          ariaLabel={`Select ${scope} (${pageCount})`}
        />
        <span aria-hidden>
          Select {scope} ({pageCount})
        </span>
      </span>
      {hasMore && selection.isPageSelected && !allSelected && (
        <button
          type="button"
          onClick={selection.selectAll}
          className="cursor-pointer font-medium text-primary underline-offset-4 hover:underline pointer-coarse:min-h-11"
        >
          Select all {totalCount}
        </button>
      )}
      {allSelected && hasMore && <span>All {totalCount} are selected.</span>}
    </div>
  );
}
