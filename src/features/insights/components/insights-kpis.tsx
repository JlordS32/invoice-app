import type { ReportSummary } from "@shared/contract";
import { KpiRow, type KpiItem } from "@/components/data-table";
import { fmtMoney } from "@/lib/format";

const NOT_ENOUGH = "Not enough data yet";

const days = (value: number) => `${value} ${value === 1 ? "day" : "days"}`;
const oneDecimal = (value: number) => Math.round(value * 10) / 10;

export function InsightsKpis({ report, period }: { report: ReportSummary; period: string }) {
  const { monthly, currency, averageDaysToPay, paidOnTimePercent } = report;
  const sum = (key: "invoiced" | "collected") => monthly.reduce((total, m) => total + m[key], 0);

  const items: KpiItem[] = [
    { label: "Collected", value: fmtMoney(sum("collected"), currency), sub: period },
    { label: "Invoiced", value: fmtMoney(sum("invoiced"), currency), sub: `${period}, tax included` },
    {
      label: "Average time to pay",
      value: averageDaysToPay === null ? "-" : days(oneDecimal(averageDaysToPay)),
      sub: averageDaysToPay === null ? NOT_ENOUGH : "From invoice date to fully paid",
    },
    {
      label: "Paid on time",
      value: paidOnTimePercent === null ? "-" : `${Math.round(paidOnTimePercent)}%`,
      sub: paidOnTimePercent === null ? NOT_ENOUGH : "Of invoices that have been paid",
    },
  ];
  return <KpiRow items={items} />;
}
