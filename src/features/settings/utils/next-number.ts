import type { InvoicingSettings } from "@shared/contract";

const MAX_PADDING = 12;

export const nextInvoiceNumber = ({
  prefix,
  nextNumber,
  padding,
}: Pick<InvoicingSettings, "prefix" | "nextNumber" | "padding">): string => {
  const width = Number.isInteger(padding) ? Math.min(Math.max(padding, 1), MAX_PADDING) : 1;
  return Number.isInteger(nextNumber) && nextNumber > 0
    ? `${prefix}${String(nextNumber).padStart(width, "0")}`
    : "-";
};
