import { FitText } from "@/components/fit-text";
import { cn } from "@/lib/utils";
import { SkeletonBlocks } from "./skeletons";

export type KpiTone = "default" | "danger" | "ok";

export interface KpiItem {
  label: string;
  value: string;
  sub: string;
  tone?: KpiTone;
  monoValue?: boolean;
}

const VALUE_SIZE_PX = 26;
const KPI_COUNT = 4;
const GRID = "grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 xl:grid-cols-4";
const COMPACT_GRID = "grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4";

interface KpiRowProps {
  items: KpiItem[];
  isCompact?: boolean;
}

export function KpiRow({ items, isCompact }: KpiRowProps) {
  return (
    <div className={isCompact ? COMPACT_GRID : GRID}>
      {items.map((item) => (
        <KpiCard key={item.label} item={item} isCompact={isCompact} />
      ))}
    </div>
  );
}

export function KpiSkeleton({ label, isCompact }: { label: string; isCompact?: boolean }) {
  return (
    <SkeletonBlocks
      label={label}
      count={KPI_COUNT}
      className={isCompact ? COMPACT_GRID : GRID}
      blockClassName={cn("h-9", isCompact && "max-sm:h-3")}
    />
  );
}

export function KpiCard({ item, isCompact }: { item: KpiItem; isCompact?: boolean }) {
  const isDanger = item.tone === "danger";
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1.5 rounded-[14px] border bg-card px-4 py-4 sm:px-5 sm:py-[18px]",
        isDanger ? "border-status-overdue/40" : "border-border",
        isCompact && "max-sm:gap-0 max-sm:px-3 max-sm:py-2.5",
      )}
    >
      <div className="font-mono text-[11px] font-medium tracking-[0.08em] text-ink-3 uppercase">
        {item.label}
      </div>
      <div
        className={cn(
          "font-medium leading-[1.2] tracking-[-0.02em] tabular-nums",
          item.monoValue && "font-mono",
          isDanger && "text-status-overdue-fg",
        )}
      >
        <FitText text={item.value} maxSize={VALUE_SIZE_PX} />
      </div>
      <div
        className={cn(
          "mt-0.5 text-xs text-ink-3",
          item.tone === "ok" && "text-status-paid-fg",
          isCompact && "max-sm:sr-only",
        )}
      >
        {item.sub}
      </div>
    </div>
  );
}
