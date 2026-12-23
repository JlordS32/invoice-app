import type { ReportSummary } from "@shared/contract";
import { SectionCard } from "@/components/cards/section-card";
import { fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AGING_META } from "../constants/report-meta";

const FULL = 100;

export function AgingReport({ report }: { report: ReportSummary }) {
  const { aging, currency, outstanding } = report;
  const total = aging.reduce((sum, bucket) => sum + bucket.amount, 0);
  return (
    <SectionCard
      eyebrow="Owed to you now"
      title={fmtMoney(outstanding.amount, currency)}
    >
      <ul className="flex flex-col gap-4">
        {aging.map((bucket) => (
          <li key={bucket.id}>
            <div className="flex items-baseline justify-between gap-3 text-[13px] font-medium">
              <span>{AGING_META[bucket.id].label}</span>
              <span className="tabular-nums">{fmtMoney(bucket.amount, currency)}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-hover">
              <div
                className={cn("h-full rounded-full", AGING_META[bucket.id].barClass)}
                style={{ width: `${total > 0 ? (bucket.amount / total) * FULL : 0}%` }}
              />
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {bucket.count} {bucket.count === 1 ? "invoice" : "invoices"}
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
