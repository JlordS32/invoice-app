import type { InvoiceStatus } from "@/features/invoices/types/invoice";

export const STATUS_DOT_CLASS: Record<InvoiceStatus, string> = {
  paid: "bg-status-paid",
  pending: "bg-status-pending",
  overdue: "bg-status-overdue",
  draft: "bg-status-draft",
};

export const STATUS_LABEL: Record<InvoiceStatus, string> = {
  paid: "Paid",
  pending: "Pending",
  overdue: "Overdue",
  draft: "Draft",
};

// CSS var references used as SVG strokes (no Tailwind utility for arbitrary stroke colours).
export const STATUS_SVG_STROKE: Record<InvoiceStatus, string> = {
  paid: "var(--status-paid)",
  pending: "var(--status-pending)",
  overdue: "var(--status-overdue)",
  draft: "var(--status-draft)",
};

export const ORDERED_STATUSES: InvoiceStatus[] = ["paid", "pending", "overdue", "draft"];
