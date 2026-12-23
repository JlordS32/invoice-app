import type { InvoiceStatus } from "@shared/contract";

export interface StatusMeta {
  label: string;
  dotClass: string;
  pillClass: string;
}

export const STATUS_META: Record<InvoiceStatus, StatusMeta> = {
  draft: {
    label: "Draft",
    dotClass: "bg-status-draft",
    pillClass: "bg-status-draft-bg text-status-draft-fg",
  },
  pending: {
    label: "Pending",
    dotClass: "bg-status-pending",
    pillClass: "bg-status-pending-bg text-status-pending-fg",
  },
  partial: {
    label: "Part paid",
    dotClass: "bg-status-partial",
    pillClass: "bg-status-partial-bg text-status-partial-fg",
  },
  overdue: {
    label: "Overdue",
    dotClass: "bg-status-overdue",
    pillClass: "bg-status-overdue-bg text-status-overdue-fg",
  },
  paid: {
    label: "Paid",
    dotClass: "bg-status-paid",
    pillClass: "bg-status-paid-bg text-status-paid-fg",
  },
  void: {
    label: "Void",
    dotClass: "bg-status-void",
    pillClass: "bg-status-void-bg text-status-void-fg",
  },
};

export const ALL_STATUSES: InvoiceStatus[] = [
  "draft",
  "pending",
  "partial",
  "overdue",
  "paid",
  "void",
];
