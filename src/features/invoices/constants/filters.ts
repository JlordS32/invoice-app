import type { DateRange, SortId } from "../utils/filter-invoices";

export const SORTS: readonly { id: SortId; label: string }[] = [
  { id: "newest", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
  { id: "amount-desc", label: "Highest amount" },
  { id: "amount-asc", label: "Lowest amount" },
  { id: "due", label: "Due date" },
];

export const DATE_RANGES: readonly { id: DateRange; label: string }[] = [
  { id: "all", label: "All time" },
  { id: "30-days", label: "Last 30 days" },
  { id: "quarter", label: "This quarter" },
  { id: "year", label: "This year" },
];
