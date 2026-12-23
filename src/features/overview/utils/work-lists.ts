import type { InvoiceSummary } from "@shared/contract";
import { daysBetween } from "@/lib/date";
import { DUE_SOON_DAYS } from "../constants/overview";

const byDueDate = (a: InvoiceSummary, b: InvoiceSummary) =>
  a.paymentDue.localeCompare(b.paymentDue);

const isOwed = (invoice: InvoiceSummary) =>
  invoice.status === "pending" || invoice.status === "partial";

export interface WorkLists {
  overdue: InvoiceSummary[];
  dueSoon: InvoiceSummary[];
  drafts: InvoiceSummary[];
}

export const toWorkLists = (invoices: InvoiceSummary[], today: string): WorkLists => ({
  overdue: invoices.filter((i) => i.status === "overdue").sort(byDueDate),
  dueSoon: invoices
    .filter((i) => isOwed(i) && daysBetween(today, i.paymentDue) <= DUE_SOON_DAYS)
    .sort(byDueDate),
  drafts: invoices.filter((i) => i.status === "draft"),
});
