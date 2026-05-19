import { KpiRow, type KpiItem } from "@/components/data-table";
import { fmtMoney } from "@/features/invoices/utils/format";
import type { OverviewMetrics } from "../hooks/use-overview-metrics";

interface OverviewKpisProps {
  metrics: OverviewMetrics;
}

const buildItems = (m: OverviewMetrics): KpiItem[] => [
  {
    label: "COLLECTED · MTD",
    value: fmtMoney(m.collectedThisMonth),
    delta: m.monthDelta,
    sub: `vs. ${fmtMoney(m.collectedLastMonth)} last`,
  },
  {
    label: "OUTSTANDING",
    value: fmtMoney(m.outstanding),
    sub: `${m.outstandingCount} live invoice${m.outstandingCount === 1 ? "" : "s"}`,
  },
  {
    label: "OVERDUE",
    value: fmtMoney(m.overdueAmt),
    sub:
      m.overdueList.length === 0
        ? "All caught up"
        : `${m.overdueList.length} need attention`,
    tone: m.overdueList.length > 0 ? "danger" : "ok",
  },
  {
    label: "DRAFTS",
    value: String(m.drafts.length).padStart(2, "0"),
    sub: m.drafts.length === 0 ? "Nothing in progress" : "Ready to send",
    monoValue: true,
  },
];

export function OverviewKpis({ metrics }: OverviewKpisProps) {
  return <KpiRow items={buildItems(metrics)} />;
}
