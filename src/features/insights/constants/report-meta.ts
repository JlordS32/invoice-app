import type { AgingId, InvoiceStatus } from "@shared/contract";

export const AGING_META: Record<AgingId, { label: string; barClass: string }> = {
  current: { label: "Not due yet", barClass: "bg-primary" },
  "1-30": { label: "1 to 30 days late", barClass: "bg-status-pending" },
  "31-60": { label: "31 to 60 days late", barClass: "bg-[#E8662A]" },
  "61+": { label: "More than 60 days late", barClass: "bg-danger-solid" },
};

export const STATUS_COLOR: Record<InvoiceStatus, string> = {
  draft: "var(--status-draft)",
  pending: "var(--status-pending)",
  partial: "var(--status-partial)",
  overdue: "var(--status-overdue)",
  paid: "var(--status-paid)",
  void: "var(--status-void)",
};
