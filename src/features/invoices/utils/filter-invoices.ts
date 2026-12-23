import type { InvoiceStatus, InvoiceSummary } from "@shared/contract";
import { daysBetween, quarterOf } from "@/lib/date";

export type SortId = "newest" | "oldest" | "amount-desc" | "amount-asc" | "due";
export type DateRange = "all" | "30-days" | "quarter" | "year";

export interface InvoiceFilter {
  query: string;
  statuses: InvoiceStatus[];
  sort: SortId;
  range: DateRange;
}

const RECENT_DAYS = 30;

const matchesQuery = (invoice: InvoiceSummary, query: string): boolean => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const texts = [invoice.number, invoice.client.name, invoice.client.email, invoice.description];
  if (texts.some((text) => text?.toLowerCase().includes(needle))) return true;
  const amount = needle.replace(/[$,\s]/g, "");
  return /^\d+(\.\d*)?$/.test(amount) && invoice.total.toFixed(2).startsWith(amount);
};

const matchesRange = (iso: string, range: DateRange, today: string | undefined): boolean => {
  if (range === "all" || !today) return true;
  if (range === "30-days") return daysBetween(iso, today) <= RECENT_DAYS;
  const sameYear = iso.slice(0, 4) === today.slice(0, 4);
  return range === "year" ? sameYear : sameYear && quarterOf(iso) === quarterOf(today);
};

const newestFirst = (a: InvoiceSummary, b: InvoiceSummary) =>
  b.createdAt.localeCompare(a.createdAt) ||
  (b.number ?? "").localeCompare(a.number ?? "", "en", { numeric: true });

const COMPARE: Record<SortId, (a: InvoiceSummary, b: InvoiceSummary) => number> = {
  newest: newestFirst,
  oldest: (a, b) => newestFirst(b, a),
  "amount-desc": (a, b) => b.total - a.total,
  "amount-asc": (a, b) => a.total - b.total,
  due: (a, b) => a.paymentDue.localeCompare(b.paymentDue),
};

export const filterInvoices = (
  invoices: InvoiceSummary[],
  { query, statuses, sort, range }: InvoiceFilter,
  today: string | undefined,
): InvoiceSummary[] =>
  invoices
    .filter(
      (invoice) =>
        (statuses.length === 0 || statuses.includes(invoice.status)) &&
        matchesRange(invoice.createdAt, range, today) &&
        matchesQuery(invoice, query),
    )
    .sort(COMPARE[sort]);
