import { useMemo } from "react";
import type { Invoice, InvoiceStatus } from "@/features/invoices/types/invoice";
import { ORDERED_STATUSES } from "../constants/status-colors";
import { buildAgingBuckets, type AgingBucket } from "../utils/aging-bucket";
import { buildEmptyMonths, monthKeyOf, type MonthBucket } from "../utils/month-bucket";

const MONTHS_WINDOW = 6;
const TOP_CLIENTS_LIMIT = 5;

export interface StatusSlice {
  status: InvoiceStatus;
  count: number;
  amount: number;
}

export interface TopClient {
  name: string;
  total: number;
}

export interface InsightsMetrics {
  months: MonthBucket[];
  monthsMax: number;
  monthsTotal: number;
  statusBreakdown: StatusSlice[];
  statusTotalAmount: number;
  topClients: TopClient[];
  topClientsMax: number;
  agingBuckets: AgingBucket[];
  paidRevenue: number;
  activeClients: number;
}

const aggregateMonths = (invoices: Invoice[]): MonthBucket[] => {
  const months = buildEmptyMonths(MONTHS_WINDOW);
  invoices.forEach((inv) => {
    const bucket = months.find((m) => m.key === monthKeyOf(inv.createdAt));
    if (!bucket) return;
    if (inv.status === "paid") bucket.paid += inv.total;
    else if (inv.status === "pending" || inv.status === "overdue") bucket.outstanding += inv.total;
  });
  return months;
};

const aggregateStatusBreakdown = (invoices: Invoice[]): StatusSlice[] =>
  ORDERED_STATUSES.map((status) => {
    const matching = invoices.filter((i) => i.status === status);
    return {
      status,
      count: matching.length,
      amount: matching.reduce((s, i) => s + i.total, 0),
    };
  });

const aggregateTopClients = (invoices: Invoice[]): TopClient[] => {
  const totals = new Map<string, number>();
  invoices.forEach((inv) => {
    totals.set(inv.clientName, (totals.get(inv.clientName) ?? 0) + inv.total);
  });
  return [...totals.entries()]
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, TOP_CLIENTS_LIMIT);
};

export const useInsightsMetrics = (invoices: Invoice[]): InsightsMetrics =>
  useMemo(() => {
    const months = aggregateMonths(invoices);
    const monthsMax = Math.max(...months.map((m) => m.paid + m.outstanding), 1);
    const monthsTotal = months.reduce((s, m) => s + m.paid + m.outstanding, 0);
    const statusBreakdown = aggregateStatusBreakdown(invoices);
    const statusTotalAmount = statusBreakdown.reduce((s, b) => s + b.amount, 0) || 1;
    const topClients = aggregateTopClients(invoices);
    const topClientsMax = topClients[0]?.total ?? 1;
    const paidRevenue = invoices
      .filter((i) => i.status === "paid")
      .reduce((s, i) => s + i.total, 0);
    const activeClients = new Set(invoices.map((i) => i.clientName)).size;

    return {
      months,
      monthsMax,
      monthsTotal,
      statusBreakdown,
      statusTotalAmount,
      topClients,
      topClientsMax,
      agingBuckets: buildAgingBuckets(invoices),
      paidRevenue,
      activeClients,
    };
  }, [invoices]);
