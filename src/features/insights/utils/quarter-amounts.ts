import type { QuarterReport } from "@shared/contract";

export type QuarterBasis = "invoice" | "payment";

const CENTS = 100;

const minus = (total: number, tax: number) =>
  (Math.round(total * CENTS) - Math.round(tax * CENTS)) / CENTS;

export const quarterAmounts = (quarter: QuarterReport, basis: QuarterBasis) => {
  const [total, tax] =
    basis === "invoice"
      ? [quarter.invoiced, quarter.invoicedTax]
      : [quarter.collected, quarter.collectedTax];
  return { sales: minus(total, tax), tax, total };
};
