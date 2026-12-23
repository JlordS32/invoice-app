import type { EventDto, EventType, InvoiceSummary } from "@shared/contract";

export type InvoiceAction =
  | "edit"
  | "send"
  | "remind"
  | "mark-sent"
  | "record-payment"
  | "view"
  | "download"
  | "duplicate"
  | "repeat"
  | "void"
  | "archive"
  | "unarchive"
  | "delete";

type ActionInput = Pick<
  InvoiceSummary,
  "status" | "amountPaid" | "amountDue" | "archived" | "sentAt"
>;

export const isOpen = ({ status }: Pick<InvoiceSummary, "status">): boolean =>
  status === "pending" || status === "partial" || status === "overdue";

export const isWaitingToBeSent = (invoice: Pick<InvoiceSummary, "status" | "sentAt">): boolean =>
  isOpen(invoice) && invoice.sentAt === null;

export const availableActions = (invoice: ActionInput): Set<InvoiceAction> => {
  const actions = new Set<InvoiceAction>(["view", "download", "duplicate", "repeat"]);
  actions.add(invoice.archived ? "unarchive" : "archive");
  if (invoice.status === "draft") {
    actions.add("edit").add("send").add("mark-sent").add("delete");
  }
  if (isOpen(invoice)) {
    actions.add("send").add(invoice.sentAt === null ? "mark-sent" : "remind");
    if (invoice.amountDue > 0) actions.add("record-payment");
    if (invoice.amountPaid === 0) actions.add("edit").add("void");
  }
  if (invoice.status === "paid") actions.add("send");
  return actions;
};

export const sendLabel = (invoice: Pick<InvoiceSummary, "status" | "sentAt">): string => {
  if (invoice.status === "draft") return "Send";
  if (isWaitingToBeSent(invoice)) return "Finish sending";
  return invoice.status === "paid" ? "Send a copy" : "Send again";
};

const firstAllowed = (allowed: Set<InvoiceAction>, wanted: InvoiceAction[]) =>
  wanted.find((action) => allowed.has(action));

export const headerActions = (invoice: ActionInput, needsResend: boolean) => {
  const allowed = availableActions(invoice);
  const isPaid = invoice.status === "paid";
  const main = firstAllowed(allowed, [
    ...(isWaitingToBeSent(invoice) ? (["send"] as const) : []),
    ...(isPaid && !needsResend ? (["download"] as const) : []),
    "record-payment",
    "send",
    "download",
  ]);
  if (main) allowed.delete(main);
  const urgent: InvoiceAction[] = [
    ...(needsResend ? (["send"] as const) : []),
    ...(isWaitingToBeSent(invoice) ? (["record-payment"] as const) : []),
    ...(invoice.status === "overdue" ? (["remind"] as const) : []),
    ...(isPaid ? (["send"] as const) : []),
  ];
  const side = firstAllowed(allowed, [...urgent, "edit", "remind", "duplicate"]);
  if (side) allowed.delete(side);
  return { main, side, rest: allowed };
};

export const isLockedByPayment = (invoice: ActionInput): boolean =>
  invoice.amountPaid > 0 && invoice.status !== "void";

const VERSION_EVENTS = new Set<EventType>([
  "invoice_edited",
  "invoice_issued",
  "invoice_marked_sent",
  "invoice_emailed",
]);

export const wasEditedAfterSending = (
  invoice: Pick<InvoiceSummary, "status" | "sentAt">,
  newestFirst: Pick<EventDto, "type">[],
): boolean =>
  (isOpen(invoice) || invoice.status === "paid") &&
  invoice.sentAt !== null &&
  newestFirst.find(({ type }) => VERSION_EVENTS.has(type))?.type === "invoice_edited";

export const invoiceName = (invoice: Pick<InvoiceSummary, "number" | "description">): string =>
  invoice.number ?? (invoice.description ? `Draft: ${invoice.description}` : "Draft");
