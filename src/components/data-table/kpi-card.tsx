import { FitText } from "@/components/fit-text";
import { cn } from "@/lib/utils";
import { SkeletonBlocks } from "./skeletons";

export type KpiTone = "default" | "danger" | "ok";

export interface KpiItem {
  label: string;
  value: string;
  sub: string;
  delta?: number | null;
  tone?: KpiTone;
  monoValue?: boolean;
}

const VALUE_SIZE_PX = 26;
const KPI_COUNT = 4;
const GRID =
  "grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 xl:grid-cols-4";

interface KpiRowProps {
  items: KpiItem[];
}

export function KpiRow({ items }: KpiRowProps) {
  return (
    <div className={GRID}>
      {items.map((item) => (
        <KpiCard key={item.label} item={item} />
      ))}
    </div>
  );
}

export function KpiSkeleton({ label }: { label: string }) {
  return <SkeletonBlocks label={label} count={KPI_COUNT} className={GRID} blockClassName="h-9" />;
}

export function KpiCard({ item }: { item: KpiItem }) {
  const isDanger = item.tone === "danger";
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1.5 rounded-[14px] border bg-card px-4 py-4 sm:px-5 sm:py-[18px]",
        isDanger ? "border-status-overdue/40" : "border-border",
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
      <div className="mt-0.5 flex items-baseline gap-2 text-xs">
        {item.delta != null && <KpiDelta value={item.delta} />}
        <span
          className={cn(
            "text-ink-3",
            item.tone === "ok" && "text-status-paid-fg",
          )}
        >
          {item.sub}
        </span>
      </div>
    </div>
  );
}

function KpiDelta({ value }: { value: number }) {
  const up = value >= 0;
  return (
    <span
      className={cn(
        "font-mono text-[11px] font-medium tracking-[0.04em] whitespace-nowrap",
        up ? "text-status-paid-fg" : "text-status-overdue-fg",
      )}
    >
      <span aria-hidden>{up ? "▲" : "▼"} </span>
      <span className="sr-only">{up ? "Up " : "Down "}</span>
      {Math.abs(value)}%
    </span>
  );
}
