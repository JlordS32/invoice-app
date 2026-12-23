import { Skeleton, SkeletonBlocks } from "@/components/data-table";
import { cn } from "@/lib/utils";
import type { InvoiceLayout } from "./invoice-filter-bar";

const ROWS = 6;
const LABEL = "Loading invoices";

export function InvoiceListSkeleton({ layout }: { layout: InvoiceLayout }) {
  if (layout === "cards")
    return (
      <SkeletonBlocks
        label={LABEL}
        count={ROWS}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        blockClassName="h-28"
      />
    );
  return (
    <div role="status" className="overflow-hidden rounded-[14px] border border-border bg-card">
      <span className="sr-only">{LABEL}</span>
      {Array.from({ length: ROWS }, (_, index) => (
        <div
          key={index}
          className={cn(
            "flex items-center gap-5 border-b border-hairline px-4 last:border-b-0",
            layout === "compact" ? "h-11" : "h-[72px]",
          )}
        >
          <Skeleton className="size-4" />
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 flex-1" />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-24" />
        </div>
      ))}
    </div>
  );
}
