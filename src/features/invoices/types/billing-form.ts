export interface ItemRow {
  key: string;
  isDeposit?: boolean;
  isUntouched?: boolean;
  name: string;
  quantity: string;
  price: string;
}

export interface BillingForm {
  clientId: string | null;
  description: string;
  paymentTerms: string;
  taxRate: string;
  discountPercent: string;
  notes: string;
  items: ItemRow[];
}

export interface InvoiceForm extends BillingForm {
  createdAt: string;
  paymentDue: string;
}

export interface LineTax {
  label: string;
  rate: number;
}

export type FieldErrors = Record<string, string>;
