import { cn } from "@/lib/utils";

export type KpiTone = "default" | "danger" | "ok";

export interface KpiItem {
  label: string;
  value: string;
  sub: string;
  delta?: number | null;
  tone?: KpiTone;
  monoValue?: boolean;
}

interface KpiRowProps {
  items: KpiItem[];
}

export function KpiRow({ items }: KpiRowProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <KpiCard key={item.label} item={item} />
      ))}
    </div>
  );
}

export function KpiCard({ item }: { item: KpiItem }) {
  const isDanger = item.tone === "danger";
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 rounded-[14px] border bg-card px-5 py-[18px]",
        isDanger ? "border-status-overdue/25 bg-status-overdue-bg/30" : "border-border",
      )}
    >
      <div className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink-3">
        {item.label}
      </div>
      <div
        className={cn(
          "mt-1.5 text-[26px] font-medium leading-[1.1] tracking-[-0.02em] tabular-nums",
          item.monoValue && "font-mono text-[30px]",
          isDanger && "text-status-overdue-fg",
        )}
      >
        {item.value}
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
        "font-mono text-[11px] font-medium tracking-[0.04em]",
        up ? "text-status-paid-fg" : "text-status-overdue-fg",
      )}
    >
      {up ? "▲" : "▼"} {Math.abs(value)}%
    </span>
  );
}
