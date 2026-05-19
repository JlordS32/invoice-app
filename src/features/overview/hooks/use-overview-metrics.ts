import { useMemo } from "react";
import type { Invoice } from "@/features/invoices";
import { daysUntil } from "@/features/invoices/utils/format";
import {
  ACTIVITY_LIMIT,
  SPARK_DAYS,
  TOP_CLIENTS_LIMIT,
  UPCOMING_LIST_LIMIT,
  UPCOMING_WINDOW_DAYS,
} from "../constants/overview";
import type {
  ActivityEvent,
  SparkPoint,
  TopClient,
  UpcomingItem,
} from "../types/overview";
import { buildActivity } from "../utils/activity";
import { buildSparkline } from "../utils/sparkline";

export interface OverviewMetrics {
  collectedThisMonth: number;
  collectedLastMonth: number;
  monthDelta: number | null;
  outstanding: number;
  outstandingCount: number;
  overdueList: Invoice[];
  overdueAmt: number;
  drafts: Invoice[];
  upcoming: UpcomingItem[];
  topClients: TopClient[];
  topMax: number;
  events: ActivityEvent[];
  sparkData: SparkPoint[];
}

const PERCENT = 100;

const sumPaidSince = (invoices: Invoice[], fromMs: number, untilMs?: number) =>
  invoices
    .filter((i) => i.status === "paid")
    .filter((i) => {
      const t = new Date(i.createdAt).getTime();
      return t >= fromMs && (untilMs === undefined || t < untilMs);
    })
    .reduce((s, i) => s + i.total, 0);

const computeTopClients = (
  invoices: Invoice[],
  monthStartMs: number,
): TopClient[] => {
  const totals = new Map<string, number>();
  invoices.forEach((i) => {
    if (new Date(i.createdAt).getTime() < monthStartMs) return;
    totals.set(i.clientName, (totals.get(i.clientName) ?? 0) + i.total);
  });
  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_CLIENTS_LIMIT) as TopClient[];
};

const computeUpcoming = (invoices: Invoice[]): UpcomingItem[] =>
  invoices
    .filter((i) => i.status === "pending")
    .map((i) => ({ invoice: i, days: daysUntil(i.paymentDue) }))
    .filter((x) => x.days >= 0 && x.days <= UPCOMING_WINDOW_DAYS)
    .sort((a, b) => a.days - b.days)
    .slice(0, UPCOMING_LIST_LIMIT);

export const useOverviewMetrics = (invoices: Invoice[]): OverviewMetrics =>
  useMemo(() => {
    const now = new Date();
    const monthStartMs = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const lastMonthStartMs = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1,
    ).getTime();

    const collectedThisMonth = sumPaidSince(invoices, monthStartMs);
    const collectedLastMonth = sumPaidSince(
      invoices,
      lastMonthStartMs,
      monthStartMs,
    );
    const monthDelta =
      collectedLastMonth === 0
        ? null
        : Math.round(
            ((collectedThisMonth - collectedLastMonth) / collectedLastMonth) *
              PERCENT,
          );

    const live = invoices.filter(
      (i) => i.status === "pending" || i.status === "overdue",
    );
    const outstanding = live.reduce((s, i) => s + i.total, 0);
    const overdueList = invoices
      .filter((i) => i.status === "overdue")
      .sort((a, b) => a.paymentDue.localeCompare(b.paymentDue));
    const overdueAmt = overdueList.reduce((s, i) => s + i.total, 0);
    const drafts = invoices.filter((i) => i.status === "draft");

    const topClients = computeTopClients(invoices, monthStartMs);
    const topMax = topClients[0]?.[1] ?? 1;

    return {
      collectedThisMonth,
      collectedLastMonth,
      monthDelta,
      outstanding,
      outstandingCount: live.length,
      overdueList,
      overdueAmt,
      drafts,
      upcoming: computeUpcoming(invoices),
      topClients,
      topMax,
      events: buildActivity(invoices).slice(0, ACTIVITY_LIMIT),
      sparkData: buildSparkline(invoices, SPARK_DAYS),
    };
  }, [invoices]);
