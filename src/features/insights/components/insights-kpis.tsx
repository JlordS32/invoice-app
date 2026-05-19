import { cn } from "@/lib/utils";
import { fmtMoney } from "@/features/invoices/utils/format";
import type { InsightsMetrics } from "../hooks/use-insights-metrics";

interface InsightsKpisProps {
  metrics: InsightsMetrics;
}

interface KpiItem {
  label: string;
  value: string;
  hint: string;
  trend?: number;
}

const AVG_PAYMENT_TIME_LABEL = "11.4d";
const COLLECTION_RATE_LABEL = "92%";
const REVENUE_TREND = 18;
const AVG_PAYMENT_TREND = -2;
const COLLECTION_RATE_TREND = 4;

const buildItems = (metrics: InsightsMetrics): KpiItem[] => [
  {
    label: "REVENUE",
    value: fmtMoney(metrics.paidRevenue),
    hint: "vs. previous 6 months",
    trend: REVENUE_TREND,
  },
  {
    label: "AVG. PAYMENT TIME",
    value: AVG_PAYMENT_TIME_LABEL,
    hint: "Faster collection",
    trend: AVG_PAYMENT_TREND,
  },
  {
    label: "COLLECTION RATE",
    value: COLLECTION_RATE_LABEL,
    hint: "Paid / sent invoices",
    trend: COLLECTION_RATE_TREND,
  },
  {
    label: "ACTIVE CLIENTS",
    value: String(metrics.activeClients),
    hint: "Billed this period",
  },
];

export function InsightsKpis({ metrics }: InsightsKpisProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {buildItems(metrics).map((item) => (
        <KpiCard key={item.label} item={item} />
      ))}
    </div>
  );
}

function KpiCard({ item }: { item: KpiItem }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-[14px] border border-border bg-card px-5 py-[18px]">
      <div className="font-mono text-[11px] tracking-wider text-muted-foreground">
        {item.label}
      </div>
      <div className="mt-1 text-[26px] font-medium leading-none tracking-tight tabular-nums">
        {item.value}
      </div>
      <div className="mt-0.5 flex items-baseline gap-2 text-xs">
        {item.trend != null && <Delta value={item.trend} />}
        <span className="text-muted-foreground">{item.hint}</span>
      </div>
    </div>
  );
}

function Delta({ value }: { value: number }) {
  const up = value >= 0;
  return (
    <span
      className={cn(
        "font-mono text-[11px] font-medium tracking-wide",
        up ? "text-status-paid" : "text-status-overdue",
      )}
    >
      {up ? "▲" : "▼"} {Math.abs(value)}%
    </span>
  );
}
