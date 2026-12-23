import type { EventDto, EventType, InvoiceSummary } from "@shared/contract";

export type InvoiceAction =
  | "edit"
  | "send"
  | "remind"
  | "mark-sent"
  | "record-payment"
  | "download"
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
  const actions = new Set<InvoiceAction>(["download", "duplicate", "repeat"]);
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

const firstAllowed = (allowed: Set<InvoiceAction>, wanted: InvoiceAction[]) =>
  wanted.find((action) => allowed.has(action));

export const headerActions = (invoice: ActionInput, needsResend: boolean) => {
  const allowed = availableActions(invoice);
  const main = firstAllowed(allowed, ["record-payment", "send", "download"]);
  if (main) allowed.delete(main);
  const urgent: InvoiceAction[] = [
    ...(needsResend ? (["send"] as const) : []),
    ...(invoice.status === "overdue" ? (["remind"] as const) : []),
  ];
  const side = firstAllowed(allowed, [...urgent, "edit", "remind", "duplicate"]);
  if (side) allowed.delete(side);
  return { main, side, rest: allowed };
};

export const isLockedByPayment = (invoice: ActionInput): boolean =>
  invoice.amountPaid > 0 && invoice.status !== "void";

const VERSION_EVENTS = new Set<EventType>(["invoice_edited", "invoice_issued", "invoice_emailed"]);

export const wasEditedAfterSending = (
  invoice: Pick<InvoiceSummary, "status">,
  newestFirst: Pick<EventDto, "type">[],
): boolean =>
  isOpen(invoice) &&
  newestFirst.find(({ type }) => VERSION_EVENTS.has(type))?.type === "invoice_edited";

export const invoiceName = (invoice: Pick<InvoiceSummary, "number" | "description">): string =>
  invoice.number ?? (invoice.description ? `Draft: ${invoice.description}` : "Draft");
