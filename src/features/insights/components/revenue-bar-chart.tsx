import { fmtMoney, fmtMoneyShort } from "@/features/invoices/utils/format";
import { ChartCard, ChartHead } from "./chart-card";
import type { MonthBucket } from "../utils/month-bucket";

interface RevenueBarChartProps {
  months: MonthBucket[];
  monthsMax: number;
  monthsTotal: number;
}

export function RevenueBarChart({ months, monthsMax, monthsTotal }: RevenueBarChartProps) {
  return (
    <ChartCard>
      <ChartHead
        eyebrow="REVENUE BY MONTH"
        title={fmtMoney(monthsTotal)}
        right={<Legend />}
      />
      <div className="grid min-h-[220px] flex-1 grid-cols-6 items-end gap-3 pt-2">
        {months.map((m) => (
          <BarColumn key={m.key} bucket={m} max={monthsMax} />
        ))}
      </div>
    </ChartCard>
  );
}

function Legend() {
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-sm bg-primary" />
        Paid
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-sm bg-status-pending" />
        Outstanding
      </span>
    </div>
  );
}

interface BarColumnProps {
  bucket: MonthBucket;
  max: number;
}

function BarColumn({ bucket, max }: BarColumnProps) {
  const total = bucket.paid + bucket.outstanding;
  const paidPct = (bucket.paid / max) * 100;
  const outPct = (bucket.outstanding / max) * 100;

  return (
    <div className="flex h-full flex-col items-stretch justify-end">
      <div className="flex flex-1 flex-col-reverse">
        {bucket.outstanding > 0 && (
          <div
            className="w-full bg-status-pending/85"
            style={{ height: `${outPct}%`, minHeight: 2 }}
            title={fmtMoney(bucket.outstanding)}
          />
        )}
        {bucket.paid > 0 && (
          <div
            className="w-full rounded-t-[4px] bg-primary"
            style={{ height: `${paidPct}%`, minHeight: 2 }}
            title={fmtMoney(bucket.paid)}
          />
        )}
      </div>
      <div className="mt-2.5 text-center font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        {bucket.label}
      </div>
      <div className="mt-0.5 text-center text-[10px] tabular-nums text-muted-foreground">
        {total > 0 ? fmtMoneyShort(total) : "-"}
      </div>
    </div>
  );
}
