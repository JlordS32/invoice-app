import type { ReactNode } from "react";
import type { ReportSummary } from "@shared/contract";
import { SectionCard } from "@/components/cards/section-card";
import { monthLabel } from "@/lib/date";
import { fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

const COLUMNS = ["invoiced", "tax", "collected"] as const;

export function MonthlyTable({ report }: { report: ReportSummary }) {
  const { monthly, currency } = report;
  const totalOf = (key: (typeof COLUMNS)[number]) => monthly.reduce((sum, m) => sum + m[key], 0);

  return (
    <SectionCard title="Month by month" eyebrow="For your tax return">
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Month by month">
        <table className="w-full text-xs sm:text-[13px]">
          <thead>
            <tr className="border-b border-border">
              <Head first>Month</Head>
              <Head>Invoiced</Head>
              <Head>Tax included</Head>
              <Head>Collected</Head>
            </tr>
          </thead>
          <tbody>
            {monthly.toReversed().map((m) => (
              <tr key={m.month} className="border-b border-hairline">
                <th scope="row" className="py-2.5 pr-2 text-left font-medium whitespace-nowrap">
                  {monthLabel(m.month, true)}
                </th>
                {COLUMNS.map((key) => (
                  <Amount key={key}>{fmtMoney(m[key], currency)}</Amount>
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
                <Amount key={key}>{fmtMoney(totalOf(key), currency)}</Amount>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Tax is counted in the month of the invoice date, whether or not it has been paid. Drafts and
        void invoices are left out.
      </p>
    </SectionCard>
  );
}

function Head({ first, children }: { first?: boolean; children: ReactNode }) {
  return (
    <th
      scope="col"
      className={cn(
        "py-2 text-xs font-medium whitespace-nowrap text-muted-foreground",
        first ? "text-left" : "pl-2 text-right sm:pl-3",
      )}
    >
      {children}
    </th>
  );
}

function Amount({ children }: { children: ReactNode }) {
  return <td className="py-2.5 pl-2 text-right whitespace-nowrap sm:pl-3 tabular-nums">{children}</td>;
}
