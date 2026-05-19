import { daysUntil } from "./format";
import type { Invoice } from "../types/invoice";

export const isLate = (invoice: Invoice) =>
  invoice.status !== "paid" && daysUntil(invoice.paymentDue) < 0;

export interface DueLabelOptions {
  longForm?: boolean;
  prefixDue?: boolean;
}

export const buildDueLabel = (invoice: Invoice, opts: DueLabelOptions = {}) => {
  if (invoice.status === "paid") return opts.longForm ? "Settled in full" : "Settled";
  const d = daysUntil(invoice.paymentDue);
  if (d < 0) return opts.longForm ? `${Math.abs(d)} days overdue` : `${Math.abs(d)}d overdue`;
  if (d === 0) return "Due today";
  if (opts.longForm) return `Due in ${d} days`;
  return opts.prefixDue ? `Due in ${d}d` : `in ${d}d`;
};
