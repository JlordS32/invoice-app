import { useState } from "react";
import type { QuarterReport, ReportSummary } from "@shared/contract";
import { SectionCard } from "@/components/cards/section-card";
import { SegmentControl, type SegmentOption } from "@/components/form";
import { monthLabel } from "@/lib/date";
import { fmtMoney } from "@/lib/format";
import { quarterAmounts, type QuarterBasis } from "../utils/quarter-amounts";
import { ReportAmount, ReportHead, ReportTable } from "./report-table";

const YEAR_LENGTH = 4;
const BASES: SegmentOption<QuarterBasis>[] = [
  { id: "invoice", label: "By invoice date" },
  { id: "payment", label: "By payment date" },
];

const NOTES: Record<QuarterBasis, string> = {
  invoice: "Counts every invoice dated in the quarter, paid or not. Drafts and void invoices are left out.",
  payment: "Counts money you received in the quarter (cash basis), with its share of the tax.",
};

function QuarterName({ from, to }: QuarterReport) {
  return (
    <>
      <span className="whitespace-nowrap">
        {monthLabel(from)} - {monthLabel(to)}
      </span>{" "}
      {to.slice(0, YEAR_LENGTH)}
    </>
  );
}

export function QuarterTable({ report, taxLabel }: { report: ReportSummary; taxLabel: string }) {
  const [basis, setBasis] = useState<QuarterBasis>("invoice");
  const { quarters, currency, today } = report;
  return (
    <SectionCard title="By quarter, for your tax return">
      <div className="mb-3 max-w-sm">
        <SegmentControl label="Count by" value={basis} options={BASES} onChange={setBasis} />
      </div>
      <ReportTable label="By quarter">
        <thead>
          <tr className="border-b border-border">
            <ReportHead first>Quarter</ReportHead>
            <ReportHead>Sales before {taxLabel}</ReportHead>
            <ReportHead>{taxLabel}</ReportHead>
            <ReportHead>{basis === "invoice" ? "Total invoiced" : "Total received"}</ReportHead>
          </tr>
        </thead>
        <tbody>
          {quarters.map((quarter) => {
            const { sales, tax, total } = quarterAmounts(quarter, basis);
            return (
              <tr key={quarter.from} className="border-b border-hairline last:border-b-0">
                <th scope="row" className="py-2.5 pr-2 text-left font-medium">
                  <QuarterName {...quarter} />
                  {quarter.to >= today && (
                    <span className="block text-xs font-normal text-muted-foreground">So far</span>
                  )}
                </th>
                <ReportAmount>{fmtMoney(sales, currency)}</ReportAmount>
                <ReportAmount>{fmtMoney(tax, currency)}</ReportAmount>
                <ReportAmount>{fmtMoney(total, currency)}</ReportAmount>
              </tr>
            );
          })}
        </tbody>
      </ReportTable>
      <p className="mt-3 text-xs text-muted-foreground">
        {NOTES[basis]} These are calendar quarters, so check that they match your tax periods.
      </p>
    </SectionCard>
  );
}
