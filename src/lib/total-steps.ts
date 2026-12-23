import type { InvoiceSummary, LineItem } from "@shared/contract";
import { fmtMoney, fmtQuantity } from "./format";

type Line = Pick<LineItem, "name" | "quantity" | "price" | "total">;

export type StepsInput = { items: Line[] } & Pick<
  InvoiceSummary,
  "currency" | "subtotal" | "discountPercent" | "discountAmount" | "taxLabel" | "taxRate" | "taxAmount"
>;

export interface TotalStep {
  label: string;
  amount: number;
}

const UNNAMED_DEDUCTION = "Less deposit";

export const isDeduction = (line: Pick<Line, "total">): boolean => line.total < 0;

const deductionLabel = ({ name, quantity, price }: Line, currency: StepsInput["currency"]): string => {
  const label = name.trim() || UNNAMED_DEDUCTION;
  return quantity === 1
    ? label
    : `${label} (${fmtQuantity(quantity)} x ${fmtMoney(Math.abs(price), currency)})`;
};

export const totalSteps = (input: StepsInput): TotalStep[] => {
  const { items, currency, discountPercent, taxRate } = input;
  const steps: TotalStep[] = [
    ...(discountPercent > 0
      ? [{ label: `Discount (${discountPercent}%)`, amount: -input.discountAmount }]
      : []),
    ...items
      .filter(isDeduction)
      .map((line) => ({ label: deductionLabel(line, currency), amount: line.total })),
    ...(taxRate > 0 ? [{ label: `${input.taxLabel} (${taxRate}%)`, amount: input.taxAmount }] : []),
  ];
  return steps.length > 0 ? [{ label: "Subtotal", amount: input.subtotal }, ...steps] : [];
};
