export type EventType =
  | "invoice_sent"
  | "invoice_paid"
  | "invoice_overdue"
  | "payment_received";

export interface EventDto {
  id: string;
  type: EventType;
  invoiceId: string | null;
  clientId: string | null;
  amount: number | null;
  message: string | null;
  createdAt: number;
}
