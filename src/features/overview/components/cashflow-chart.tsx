import { fmtMoney } from "@/features/invoices/utils/format";
import type { SparkPoint } from "../types/overview";
import { OverviewCard } from "./overview-card";

interface CashflowChartProps {
  data: SparkPoint[];
  total: number;
}

const MIN_BAR_HEIGHT_PCT = 1;
const SPARK_HEIGHT_PX = 96;

export function CashflowChart({ data, total }: CashflowChartProps) {
  const max = Math.max(...data.map((d) => d.amount), 1);
  const mid = data[Math.floor(data.length / 2)];

  return (
    <OverviewCard
      eyebrow="CASH IN · LAST 30 DAYS"
      title={fmtMoney(total)}
      action={
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-3">
          <span className="size-2 rounded-full bg-primary" />
          Payments received
        </span>
      }
    >
      <div
        className="grid items-end gap-0.5 py-1"
        style={{
          gridTemplateColumns: `repeat(${data.length}, 1fr)`,
          height: `${SPARK_HEIGHT_PX}px`,
        }}
      >
        {data.map((d, i) => {
          const pct = (d.amount / max) * 100;
          const height = d.amount > 0 ? Math.max(pct, MIN_BAR_HEIGHT_PCT) : 0;
          return (
            <div
              key={i}
              className="flex h-full items-end"
              title={`${d.label} · ${fmtMoney(d.amount)}`}
            >
              <div
                className="w-full min-h-px rounded-sm bg-gradient-to-b from-primary to-primary/60 transition-[filter] hover:brightness-110"
                style={{ height: `${height}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.06em] text-ink-4">
        <span>{data[0]?.label ?? ""}</span>
        <span>{mid?.label ?? ""}</span>
        <span>{data[data.length - 1]?.label ?? ""}</span>
      </div>
    </OverviewCard>
  );
}
