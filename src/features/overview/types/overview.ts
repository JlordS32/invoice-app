import type { Invoice } from "@/features/invoices";

export interface SparkPoint {
  label: string;
  amount: number;
}

export interface UpcomingItem {
  invoice: Invoice;
  days: number;
}

export type TopClient = readonly [name: string, amount: number];
