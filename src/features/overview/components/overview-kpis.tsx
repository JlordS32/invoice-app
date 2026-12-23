import type { MoneyCount, ReportSummary } from "@shared/contract";
import { KpiRow, type KpiItem } from "@/components/data-table";
import { percentChange } from "@/features/reports";
import { fmtMoney } from "@/lib/format";

const countOf = ({ count }: MoneyCount) => `${count} ${count === 1 ? "invoice" : "invoices"}`;

export function OverviewKpis({ report }: { report: ReportSummary }) {
  const { outstanding, overdue, drafts, collected, currency } = report;
  const change = percentChange(collected.thisMonth, collected.lastMonth);
  const items: KpiItem[] = [
    {
      label: "Owed to you",
      value: fmtMoney(outstanding.amount, currency),
      sub: countOf(outstanding),
    },
    {
      label: "Overdue",
      value: fmtMoney(overdue.amount, currency),
      sub: overdue.count > 0 ? countOf(overdue) : "Nothing is late",
      tone: overdue.count > 0 ? "danger" : "ok",
    },
    {
      label: "Collected this month",
      value: fmtMoney(collected.thisMonth, currency),
      delta: change,
      sub:
        change === null
          ? "Nothing collected last month"
          : `from ${fmtMoney(collected.lastMonth, currency)} last month`,
    },
    { label: "Drafts", value: fmtMoney(drafts.amount, currency), sub: `${countOf(drafts)} not sent` },
  ];
  return <KpiRow items={items} />;
}
