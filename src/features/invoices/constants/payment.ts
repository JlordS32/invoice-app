import type { PaymentMethod } from "@shared/contract";

export const METHOD_LABELS: Record<PaymentMethod, string> = {
  bank: "Bank transfer",
  card: "Card",
  cash: "Cash",
  other: "Other",
};
