import type { Invoice } from "@/features/invoices";
import { TIMING } from "../constants/overview";
import type { ActivityEvent } from "../types/overview";

export const buildActivity = (invoices: Invoice[]): ActivityEvent[] => {
  const events: ActivityEvent[] = [];
  invoices.forEach((i) => {
    events.push({ type: "created", date: i.createdAt, invoice: i });
    if (i.status === "paid") {
      const issued = new Date(i.createdAt).getTime();
      const due = new Date(i.paymentDue).getTime();
      const paid = new Date(issued + (due - issued) * TIMING.paidRatio)
        .toISOString()
        .slice(0, 10);
      events.push({ type: "paid", date: paid, invoice: i });
    } else if (i.status === "overdue") {
      events.push({ type: "overdue", date: i.paymentDue, invoice: i });
    }
  });
  return events.sort((a, b) => b.date.localeCompare(a.date));
};
