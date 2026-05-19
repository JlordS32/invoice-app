import { useMemo } from "react";
import type { Invoice } from "@/features/invoices";
import type { ClientStats } from "../types/client";

const EMPTY_STATS: ClientStats = {
  invoiceCount: 0,
  lifetimeValue: 0,
  outstanding: 0,
  collected: 0,
  paidCount: 0,
  lastInvoiceAt: "",
};

const isOutstandingStatus = (status: Invoice["status"]) =>
  status === "pending" || status === "overdue";

const buildEmpty = (): ClientStats => ({ ...EMPTY_STATS });

const accumulate = (stats: ClientStats, invoice: Invoice): ClientStats => {
  const next: ClientStats = {
    invoiceCount: stats.invoiceCount + 1,
    lifetimeValue: stats.lifetimeValue + invoice.total,
    outstanding: stats.outstanding + (isOutstandingStatus(invoice.status) ? invoice.total : 0),
    collected: stats.collected + (invoice.status === "paid" ? invoice.total : 0),
    paidCount: stats.paidCount + (invoice.status === "paid" ? 1 : 0),
    lastInvoiceAt:
      !stats.lastInvoiceAt || invoice.createdAt > stats.lastInvoiceAt
        ? invoice.createdAt
        : stats.lastInvoiceAt,
  };
  return next;
};

export const useClientStats = (invoices: Invoice[]): Map<string, ClientStats> => {
  return useMemo(() => {
    const map = new Map<string, ClientStats>();
    invoices.forEach((inv) => {
      const key = inv.clientId || inv.clientName;
      if (!key) return;
      const current = map.get(key) ?? buildEmpty();
      map.set(key, accumulate(current, inv));
    });
    return map;
  }, [invoices]);
};

export const getStatsFor = (
  map: Map<string, ClientStats>,
  clientId: string,
  clientName?: string,
): ClientStats => map.get(clientId) ?? (clientName ? map.get(clientName) : undefined) ?? EMPTY_STATS;
