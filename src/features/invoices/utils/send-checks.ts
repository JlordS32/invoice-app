import type { InvoiceDetail, InvoiceSummary } from "@shared/contract";
import { isOpen } from "./lifecycle";

export const isLateBeforeSending = (
  invoice: Pick<InvoiceSummary, "status" | "paymentDue" | "sentAt">,
  today: string,
): boolean =>
  (invoice.status === "draft" || (isOpen(invoice) && invoice.sentAt === null)) &&
  invoice.paymentDue < today;

export const refusedMessage = ({ number }: InvoiceDetail, refused: string[]) => ({
  title: `${number ?? "The invoice"} did not reach everyone.`,
  description: `The mail server refused ${refused.join(", ")}. The others got it.`,
});
