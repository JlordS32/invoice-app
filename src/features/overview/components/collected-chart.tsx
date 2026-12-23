import type { ReportSummary } from "@shared/contract";
import { SectionCard } from "@/components/cards/section-card";
import { BarChart, type BarSeries } from "@/features/reports";
import { fmtDate, fmtDateShort, fmtMoney } from "@/lib/format";
import { CHART_DAYS } from "../constants/overview";

const SERIES: BarSeries[] = [{ name: "Collected", color: "var(--chart-collected)" }];
const CHART_HEIGHT = 168;
const LABEL_EVERY = 7;

export function CollectedChart({ report }: { report: ReportSummary }) {
  const days = report.daily.slice(-CHART_DAYS);
  const paidDays = days.filter((day) => day.collected > 0);
  const total = fmtMoney(
    days.reduce((sum, day) => sum + day.collected, 0),
    report.currency,
  );
  return (
    <SectionCard eyebrow={`Collected, last ${CHART_DAYS} days`} title={total}>
      {paidDays.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No payments in the last {CHART_DAYS} days.
        </p>
      ) : (
        <>
          <BarChart
            label={`Bar chart of money collected each day. ${total} in ${CHART_DAYS} days.`}
            series={SERIES}
            currency={report.currency}
            height={CHART_HEIGHT}
            columns={days.map((day, i) => ({
              key: day.date,
              title: fmtDate(day.date),
              axisLabel: (days.length - 1 - i) % LABEL_EVERY === 0 ? fmtDateShort(day.date) : "",
              values: [day.collected],
            }))}
          />
          <ul className="sr-only">
            {paidDays.map((day) => (
              <li key={day.date}>
                {fmtDate(day.date)}: {fmtMoney(day.collected, report.currency)}
              </li>
            ))}
          </ul>
        </>
      )}
    </SectionCard>
  );
}
