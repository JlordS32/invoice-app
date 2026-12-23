export interface ItemRow {
  key: string;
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

export type FieldErrors = Record<string, string>;
