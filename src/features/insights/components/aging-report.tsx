import { cn } from "@/lib/utils";
import { fmtMoney } from "@/features/invoices/utils/format";
import { ChartCard, ChartHead } from "./chart-card";
import type { AgingBucket } from "../utils/aging-bucket";

interface AgingReportProps {
  buckets: AgingBucket[];
}

export function AgingReport({ buckets }: AgingReportProps) {
  const total = buckets.reduce((s, b) => s + b.amount, 0) || 1;
  return (
    <ChartCard>
      <ChartHead
        eyebrow="AGING REPORT"
        right={<span className="text-xs text-muted-foreground">Outstanding by bucket</span>}
      />
      <ul className="flex flex-col gap-4">
        {buckets.map((bucket) => (
          <AgingRow key={bucket.id} bucket={bucket} total={total} />
        ))}
      </ul>
    </ChartCard>
  );
}

interface AgingRowProps {
  bucket: AgingBucket;
  total: number;
}

function AgingRow({ bucket, total }: AgingRowProps) {
  const pct = (bucket.amount / total) * 100;
  return (
    <li className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-medium">{bucket.label}</span>
        <span className="text-sm font-medium tabular-nums">{fmtMoney(bucket.amount)}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-[width] duration-300", bucket.barClass)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="text-xs text-muted-foreground">{bucket.meta}</div>
    </li>
  );
}
