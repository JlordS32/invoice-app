import type { Invoice } from "@/features/invoices";
import { TIMING } from "../constants/overview";
import type { SparkPoint } from "../types/overview";

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

// Use createdAt + ratio as synthetic "paid" date since the API
// doesn't expose a paid timestamp yet. Mirrors the design source.
const syntheticPaidKey = (inv: Invoice) => {
  const issued = new Date(inv.createdAt).getTime();
  const due = new Date(inv.paymentDue).getTime();
  return new Date(issued + (due - issued) * TIMING.paidRatio)
    .toISOString()
    .slice(0, 10);
};

export const buildSparkline = (
  invoices: Invoice[],
  days: number,
): SparkPoint[] => {
  const paidInvoices = invoices.filter((i) => i.status === "paid");
  const today = startOfToday();
  const out: SparkPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * TIMING.msPerDay);
    const key = d.toISOString().slice(0, 10);
    const amount = paidInvoices
      .filter((inv) => syntheticPaidKey(inv) === key)
      .reduce((s, inv) => s + inv.total, 0);
    out.push({
      label: d.toLocaleDateString("en-AU", { day: "2-digit", month: "short" }),
      amount,
    });
  }
  return out;
};
