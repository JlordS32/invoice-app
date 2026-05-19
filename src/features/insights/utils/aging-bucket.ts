import type { Invoice } from "@/features/invoices/types/invoice";
import { daysUntil } from "@/features/invoices/utils/format";
import { AGING_BUCKETS, type AgingBucketDef } from "../constants/aging";

export interface AgingBucket extends AgingBucketDef {
  amount: number;
}

export const buildAgingBuckets = (invoices: Invoice[]): AgingBucket[] => {
  const buckets: AgingBucket[] = AGING_BUCKETS.map((b) => ({ ...b, amount: 0 }));
  invoices.forEach((inv) => {
    if (inv.status !== "pending" && inv.status !== "overdue") return;
    const overdueDays = -daysUntil(inv.paymentDue);
    const target = buckets.find((b) => overdueDays < b.maxDaysOverdue);
    if (target) target.amount += inv.total;
  });
  return buckets;
};
