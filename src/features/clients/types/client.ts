import type { InvoiceAddress } from "@/features/invoices";

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: InvoiceAddress;
  createdAt: string;
  archived?: boolean;
}

export interface ClientStats {
  invoiceCount: number;
  lifetimeValue: number;
  outstanding: number;
  collected: number;
  paidCount: number;
  lastInvoiceAt: string;
}

export interface ClientWithStats extends Client {
  stats: ClientStats;
}
