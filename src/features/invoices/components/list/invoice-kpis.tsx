import type { ReportSummary } from "@shared/contract";
import { ErrorState, KpiRow, SkeletonBlocks, type KpiItem } from "@/components/data-table";
import { useReportSummary } from "@/features/reports";
import { fmtMoney } from "@/lib/format";
import { countOf } from "../../utils/count-of";

const buildKpis = (report: ReportSummary): KpiItem[] => {
  const { currency, outstanding, overdue, collected, drafts } = report;
  return [
    {
      label: "Outstanding",
      value: fmtMoney(outstanding.amount, currency),
      sub: outstanding.count === 0 ? "Nothing owed" : countOf(outstanding.count, "open invoice"),
    },
    {
      label: "Overdue",
      value: fmtMoney(overdue.amount, currency),
      sub: overdue.count === 0 ? "Nothing late" : countOf(overdue.count, "late invoice"),
      tone: overdue.count > 0 ? "danger" : "ok",
    },
    {
      label: "Collected this quarter",
      value: fmtMoney(collected.thisQuarter, currency),
      sub: `${fmtMoney(collected.lastQuarter, currency)} last quarter`,
    },
    {
      label: "Drafts",
      value: fmtMoney(drafts.amount, currency),
      sub: drafts.count === 0 ? "None waiting" : `${countOf(drafts.count, "draft")} not sent`,
    },
  ];
};

export function InvoiceKpis() {
  const { data, error, refetch } = useReportSummary();
  if (data) return <KpiRow items={buildKpis(data)} />;
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
  return (
    <SkeletonBlocks
      label="Loading totals"
      count={4}
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      blockClassName="h-9"
    />
  );
}
