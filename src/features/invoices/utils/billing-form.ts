import type { InvoicingSettings, LineItemInput } from "@shared/contract";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_NOTES_LENGTH,
  MAX_PAYMENT_TERMS,
  MAX_PERCENT,
  PERCENT_DECIMALS,
} from "../constants/form";
import type { BillingForm, FieldErrors } from "../types/billing-form";
import { itemErrors, newItemRow, titleFrom, toLineItem } from "./item-rows";
import { calcTotals, lineTotal, type InvoiceTotals } from "./money";
import { parseDecimal } from "./number-input";

export interface BillingSource {
  description: string;
  paymentTerms: number;
  taxRate: number;
  discountPercent: number;
  notes: string | null;
  items: LineItemInput[];
}

export const blankBilling = (invoicing: InvoicingSettings, clientId: string | null): BillingForm => ({
  clientId,
  description: "",
  paymentTerms: String(invoicing.paymentTerms),
  taxRate: invoicing.taxRegistered ? String(invoicing.taxRate) : "0",
  discountPercent: "0",
  notes: invoicing.notes,
  items: [newItemRow()],
});

export const billingFrom = (source: BillingSource, clientId: string): BillingForm => ({
  clientId,
  description: source.description,
  paymentTerms: String(source.paymentTerms),
  taxRate: String(source.taxRate),
  discountPercent: String(source.discountPercent),
  notes: source.notes ?? "",
  items: source.items.length > 0 ? source.items.map((item) => newItemRow(item)) : [newItemRow()],
});

const percentOf = (text: string): number | null =>
  text.trim() === "" ? 0 : parseDecimal(text, PERCENT_DECIMALS);

export const termsOf = (text: string): number | null => {
  const days = parseDecimal(text, 0);
  return days !== null && days <= MAX_PAYMENT_TERMS ? days : null;
};

const percentError = (text: string): string | null => {
  const percent = percentOf(text);
  if (percent === null) return "Use a number such as 10 or 12.5.";
  return percent > MAX_PERCENT ? `Must be ${MAX_PERCENT} or less.` : null;
};

export const validateBilling = (form: BillingForm): FieldErrors => {
  const errors: FieldErrors = {};
  if (!form.clientId) errors.clientId = "Choose a client, or add a new one.";
  if (form.description.length > MAX_DESCRIPTION_LENGTH)
    errors.description = `Keep it under ${MAX_DESCRIPTION_LENGTH} characters.`;
  if (termsOf(form.paymentTerms) === null)
    errors.paymentTerms = `Use whole days, from 0 to ${MAX_PAYMENT_TERMS}.`;
  if (form.notes.length > MAX_NOTES_LENGTH)
    errors.notes = `Keep it under ${MAX_NOTES_LENGTH} characters.`;
  const discount = percentError(form.discountPercent);
  const tax = percentError(form.taxRate);
  if (discount) errors.discountPercent = discount;
  if (tax) errors.taxRate = tax;
  if (previewTotals(form).total < 0)
    errors.items = "The lines add up to less than zero. Take off a smaller amount.";
  return Object.assign(errors, ...form.items.map(itemErrors)) as FieldErrors;
};

export const toBillingBody = (form: BillingForm) => ({
  clientId: form.clientId ?? "",
  description: form.description.trim() || titleFrom(form.items),
  paymentTerms: termsOf(form.paymentTerms) ?? 0,
  taxRate: percentOf(form.taxRate) ?? 0,
  discountPercent: percentOf(form.discountPercent) ?? 0,
  notes: form.notes.trim() || null,
  items: form.items.map(toLineItem),
});

export const previewTotals = (form: BillingForm): InvoiceTotals => calcTotals(toBillingBody(form));

export const previewItems = (form: BillingForm) =>
  form.items.map(toLineItem).map((item) => ({ ...item, total: lineTotal(item.quantity, item.price) }));
