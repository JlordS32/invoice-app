import type { InvoiceStatus, InvoiceSummary } from "@shared/contract";
import { addDays, quarterDays, quarterOf } from "@/lib/date";

export type SortId = "newest" | "oldest" | "amount-desc" | "amount-asc" | "due";
export type DateRange = "all" | "30-days" | "quarter" | "year";

export interface InvoiceFilter {
  query: string;
  statuses: InvoiceStatus[];
  sort: SortId;
  range: DateRange;
}

const RECENT_DAYS = 30;
const LAST_DAY = "9999-12-31";

const matchesQuery = (invoice: InvoiceSummary, query: string): boolean => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const texts = [invoice.number, invoice.client.name, invoice.client.email, invoice.description];
  if (texts.some((text) => text?.toLowerCase().includes(needle))) return true;
  const amount = needle.replace(/[$,\s]/g, "");
  return /^\d+(\.\d*)?$/.test(amount) && invoice.total.toFixed(2).startsWith(amount);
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

export const rangeDays = (
  range: DateRange,
  today: string | undefined,
): { from?: string; to?: string } => {
  if (range === "all" || !today) return {};
  if (range === "30-days") return { from: addDays(today, -RECENT_DAYS) };
  const year = today.slice(0, 4);
  if (range === "year") return { from: `${year}-01-01`, to: `${year}-12-31` };
  return quarterDays(Number(year), quarterOf(today));
};

export const toExportFilter = (
  { query, statuses, sort, range }: InvoiceFilter,
  today: string | undefined,
  archived: boolean,
) => ({
  ...rangeDays(range, today),
  q: query.trim() || undefined,
  status: statuses,
  sort,
  archived,
});

export const filterInvoices = (
  invoices: InvoiceSummary[],
  { query, statuses, sort, range }: InvoiceFilter,
  today: string | undefined,
): InvoiceSummary[] => {
  const { from = "", to = LAST_DAY } = rangeDays(range, today);
  return invoices
    .filter(
      (invoice) =>
        (statuses.length === 0 || statuses.includes(invoice.status)) &&
        invoice.createdAt >= from &&
        invoice.createdAt <= to &&
        matchesQuery(invoice, query),
    )
    .sort(COMPARE[sort]);
};
