import type { InvoiceStatus } from "../types/invoice";

export interface StatusMeta {
  label: string;
  dotClass: string;
  pillClass: string;
}

export const STATUS_META: Record<InvoiceStatus, StatusMeta> = {
  paid: {
    label: "Paid",
    dotClass: "bg-status-paid",
    pillClass: "bg-status-paid-bg text-status-paid",
  },
  pending: {
    label: "Pending",
    dotClass: "bg-status-pending",
    pillClass: "bg-status-pending-bg text-status-pending",
  },
  overdue: {
    label: "Overdue",
    dotClass: "bg-status-overdue",
    pillClass: "bg-status-overdue-bg text-status-overdue",
  },
  draft: {
    label: "Draft",
    dotClass: "bg-status-draft",
    pillClass: "bg-status-draft-bg text-status-draft",
  },
};

export const ALL_STATUSES: InvoiceStatus[] = ["paid", "pending", "overdue", "draft"];
