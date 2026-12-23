import type { ReportSummary } from "@shared/contract";
import { SectionCard } from "@/components/cards/section-card";
import { monthLabel } from "@/lib/date";
import { fmtMoney } from "@/lib/format";
import { ReportAmount, ReportHead, ReportTable } from "./report-table";

const COLUMNS = ["invoiced", "tax", "collected"] as const;

export function MonthlyTable({ report, taxLabel }: { report: ReportSummary; taxLabel: string }) {
  const { monthly, currency } = report;
  const totalOf = (key: (typeof COLUMNS)[number]) => monthly.reduce((sum, m) => sum + m[key], 0);

  return (
    <SectionCard title="Month by month">
      <ReportTable label="Month by month">
          <thead>
            <tr className="border-b border-border">
              <ReportHead first>Month</ReportHead>
              <ReportHead>Invoiced</ReportHead>
              <ReportHead>{taxLabel} in it</ReportHead>
              <ReportHead>Collected</ReportHead>
            </tr>
          </thead>
          <tbody>
            {monthly.toReversed().map((m) => (
              <tr key={m.month} className="border-b border-hairline">
                <th scope="row" className="py-2.5 pr-2 text-left font-medium whitespace-nowrap">
                  {monthLabel(m.month, true)}
                </th>
                {COLUMNS.map((key) => (
                  <ReportAmount key={key}>{fmtMoney(m[key], currency)}</ReportAmount>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <th scope="row" className="py-2.5 pr-2 text-left">
                Total
              </th>
              {COLUMNS.map((key) => (
                <ReportAmount key={key}>{fmtMoney(totalOf(key), currency)}</ReportAmount>
              ))}
            </tr>
          </tfoot>
      </ReportTable>
      <p className="mt-3 text-xs text-muted-foreground">
        Invoiced amounts include {taxLabel}. They count in the month of the invoice date, paid or not.
        Drafts and void invoices are left out.
      </p>
    </SectionCard>
  );
}
