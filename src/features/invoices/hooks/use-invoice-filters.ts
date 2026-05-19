import { useMemo, useState } from "react";
import type { Invoice, InvoiceStatus } from "../types/invoice";

export type SortId = "newest" | "oldest" | "amount-desc" | "amount-asc" | "due";
export type DateRange = "All time" | "Last 30 days" | "This quarter" | "This year";

interface UseInvoiceFiltersOpts {
  invoices: Invoice[];
}

const matchesQuery = (inv: Invoice, q: string) => {
  if (!q) return true;
  const needle = q.toLowerCase();
  return (
    inv.id.toLowerCase().includes(needle) ||
    inv.clientName.toLowerCase().includes(needle) ||
    inv.description.toLowerCase().includes(needle)
  );
};

const matchesDateRange = (inv: Invoice, range: DateRange) => {
  if (range === "All time") return true;
  const d = new Date(inv.createdAt).getTime();
  const now = Date.now();
  const day = 86400000;
  if (range === "Last 30 days") return now - d <= 30 * day;
  if (range === "This year") return new Date(inv.createdAt).getFullYear() === new Date().getFullYear();
  if (range === "This quarter") {
    const created = new Date(inv.createdAt);
    const nowD = new Date();
    return (
      created.getFullYear() === nowD.getFullYear() &&
      Math.floor(created.getMonth() / 3) === Math.floor(nowD.getMonth() / 3)
    );
  }
  return true;
};

const sortFns: Record<SortId, (a: Invoice, b: Invoice) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  "amount-desc": (a, b) => b.total - a.total,
  "amount-asc": (a, b) => a.total - b.total,
  due: (a, b) => a.paymentDue.localeCompare(b.paymentDue),
};

export const useInvoiceFilters = ({ invoices }: UseInvoiceFiltersOpts) => {
  const [query, setQuery] = useState("");
  const [statuses, setStatuses] = useState<InvoiceStatus[]>([]);
  const [sort, setSort] = useState<SortId>("newest");
  const [dateRange, setDateRange] = useState<DateRange>("All time");

  const toggleStatus = (s: InvoiceStatus) =>
    setStatuses((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const filtered = useMemo(() => {
    return invoices
      .filter((inv) => matchesQuery(inv, query))
      .filter((inv) => (statuses.length === 0 ? true : statuses.includes(inv.status)))
      .filter((inv) => matchesDateRange(inv, dateRange))
      .sort(sortFns[sort]);
  }, [invoices, query, statuses, sort, dateRange]);

  return {
    query,
    setQuery,
    statuses,
    toggleStatus,
    sort,
    setSort,
    dateRange,
    setDateRange,
    filtered,
  };
};
