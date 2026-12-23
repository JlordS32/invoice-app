import type { ReportSummary } from "@shared/contract";
import { SectionCard } from "@/components/cards/section-card";
import { BarChart, type BarSeries } from "@/features/reports";
import { monthLabel } from "@/lib/date";
import { fmtMoney } from "@/lib/format";

const SERIES: BarSeries[] = [
  { name: "Invoiced", color: "var(--chart-invoiced)" },
  { name: "Collected", color: "var(--chart-collected)" },
];

const CHART_HEIGHT = 240;

export function MonthlyChart({ report }: { report: ReportSummary }) {
  const { monthly, currency } = report;
  const total = (key: "invoiced" | "collected") =>
    fmtMoney(
      monthly.reduce((sum, m) => sum + m[key], 0),
      currency,
    );
  return (
    <SectionCard title="Invoiced and collected" eyebrow="By month">
      <BarChart
        label={`Bar chart by month. Invoiced ${total("invoiced")} and collected ${total("collected")} in total. The table called Month by month has every number.`}
        series={SERIES}
        currency={currency}
        height={CHART_HEIGHT}
        columns={monthly.map((m) => ({
          key: m.month,
          title: monthLabel(m.month, true),
          axisLabel: monthLabel(m.month),
          values: [m.invoiced, m.collected],
        }))}
      />
    </SectionCard>
  );
}
