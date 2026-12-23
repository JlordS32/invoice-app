import type { InvoiceSummary } from "@shared/contract";
import { daysBetween } from "@/lib/date";
import { fmtDateShort } from "@/lib/format";

type DueInput = Pick<InvoiceSummary, "status" | "paymentDue" | "paidOn">;

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

export const dueLabel = (invoice: DueInput, today: string | undefined): string => {
  if (invoice.status === "draft") return "Not sent yet";
  if (invoice.status === "void") return "Cancelled";
  if (invoice.status === "paid") {
    return invoice.paidOn ? `Paid ${fmtDateShort(invoice.paidOn)}` : "Paid";
  }
  if (!today) return "";
  const left = daysBetween(today, invoice.paymentDue);
  if (left < 0) return `${days(-left)} late`;
  return left === 0 ? "Due today" : `Due in ${days(left)}`;
};

export const termsLabel = (terms: number): string =>
  terms === 0 ? "Due on receipt" : `${days(terms)} to pay`;
