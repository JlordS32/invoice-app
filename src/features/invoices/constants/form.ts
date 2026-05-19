export interface PaymentTermOption {
  value: number;
  label: string;
}

export const PAYMENT_TERMS: PaymentTermOption[] = [
  { value: 1, label: "Net 1 day" },
  { value: 7, label: "Net 7 days" },
  { value: 14, label: "Net 14 days" },
  { value: 30, label: "Net 30 days" },
];

export const DEFAULT_PAYMENT_TERMS = 7;
export const MAX_DESCRIPTION_LENGTH = 500;
export const MAX_ITEMS = 100;
export const MIN_ITEMS = 1;
export const MAX_PAYMENT_TERMS = 365;
