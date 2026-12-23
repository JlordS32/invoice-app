import type { InvoiceSummary } from "@shared/contract";

export type InvoiceAction =
  | "edit"
  | "send"
  | "remind"
  | "mark-sent"
  | "record-payment"
  | "duplicate"
  | "repeat"
  | "void"
  | "archive"
  | "unarchive"
  | "delete";

type ActionInput = Pick<InvoiceSummary, "status" | "amountPaid" | "amountDue" | "archived">;

export const isOpen = ({ status }: Pick<InvoiceSummary, "status">): boolean =>
  status === "pending" || status === "partial" || status === "overdue";

export const availableActions = (invoice: ActionInput): Set<InvoiceAction> => {
  const actions = new Set<InvoiceAction>(["duplicate", "repeat"]);
  actions.add(invoice.archived ? "unarchive" : "archive");
  if (invoice.status === "draft") {
    actions.add("edit").add("send").add("mark-sent").add("delete");
  }
  if (isOpen(invoice)) {
    actions.add("send").add("remind");
    if (invoice.amountDue > 0) actions.add("record-payment");
    if (invoice.amountPaid === 0) actions.add("edit").add("void");
  }
  return actions;
};

export const invoiceName = (invoice: Pick<InvoiceSummary, "number" | "description">): string =>
  invoice.number ?? (invoice.description ? `Draft: ${invoice.description}` : "Draft");
