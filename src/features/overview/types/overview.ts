import type { Invoice } from "@/features/invoices";

export type ActivityType = "paid" | "created" | "overdue" | "viewed";

export interface ActivityEvent {
  type: ActivityType;
  date: string;
  invoice: Invoice;
}

export interface SparkPoint {
  label: string;
  amount: number;
}

export interface UpcomingItem {
  invoice: Invoice;
  days: number;
}

export type TopClient = readonly [name: string, amount: number];
