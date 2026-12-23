import type { InvoicingSettings, LineItemInput } from "@shared/contract";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_ITEM_NAME_LENGTH,
  MAX_NOTES_LENGTH,
  MAX_PAYMENT_TERMS,
  MAX_PERCENT,
  MAX_PRICE,
  MAX_QUANTITY,
  PERCENT_DECIMALS,
  PRICE_DECIMALS,
  QUANTITY_DECIMALS,
} from "../constants/form";
import type { BillingForm, FieldErrors, ItemRow } from "../types/billing-form";
import { calcTotals, lineTotal, type InvoiceTotals } from "./money";
import { parseDecimal, parsePrice, toPriceText } from "./number-input";

let rowCount = 0;

export const newItemRow = (item?: LineItemInput): ItemRow => ({
  key: `row-${(rowCount += 1)}`,
  name: item?.name ?? "",
  quantity: item ? String(item.quantity) : "1",
  price: item ? toPriceText(item.price) : "",
});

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

export const depositRow = (): ItemRow => ({ ...newItemRow(), name: "Less deposit", price: "-" });

export const billingFrom = (source: BillingSource, clientId: string): BillingForm => ({
  clientId,
  description: source.description,
  paymentTerms: String(source.paymentTerms),
  taxRate: String(source.taxRate),
  discountPercent: String(source.discountPercent),
  notes: source.notes ?? "",
  items: source.items.length > 0 ? source.items.map(newItemRow) : [newItemRow()],
});

const percentOf = (text: string): number | null =>
  text.trim() === "" ? 0 : parseDecimal(text, PERCENT_DECIMALS);

export const termsOf = (text: string): number | null => {
  const days = parseDecimal(text, 0);
  return days !== null && days <= MAX_PAYMENT_TERMS ? days : null;
};

const itemErrors = (item: ItemRow, index: number): FieldErrors => {
  const errors: FieldErrors = {};
  const quantity = parseDecimal(item.quantity, QUANTITY_DECIMALS);
  const price = parsePrice(item.price, PRICE_DECIMALS);
  if (!item.name.trim()) errors[`items.${index}.name`] = "Say what this line is for.";
  else if (item.name.length > MAX_ITEM_NAME_LENGTH)
    errors[`items.${index}.name`] = `Keep it under ${MAX_ITEM_NAME_LENGTH} characters.`;
  if (quantity === null) errors[`items.${index}.quantity`] = "Use a number such as 1 or 7.5.";
  else if (quantity <= 0) errors[`items.${index}.quantity`] = "Must be more than 0.";
  else if (quantity > MAX_QUANTITY) errors[`items.${index}.quantity`] = "This is too large.";
  if (price === null) errors[`items.${index}.price`] = "Use a price such as 120 or 99.50.";
  else if (Math.abs(price) > MAX_PRICE) errors[`items.${index}.price`] = "This price is too large.";
  return errors;
};

const percentError = (text: string): string | null => {
  const percent = percentOf(text);
  if (percent === null) return "Use a number such as 10 or 12.5.";
  return percent > MAX_PERCENT ? `Must be ${MAX_PERCENT} or less.` : null;
};

export const validateBilling = (form: BillingForm): FieldErrors => {
  const errors: FieldErrors = {};
  if (!form.clientId) errors.clientId = "Choose a client, or add a new one.";
  if (!form.description.trim()) errors.description = "Say what the work was.";
  else if (form.description.length > MAX_DESCRIPTION_LENGTH)
    errors.description = `Keep it under ${MAX_DESCRIPTION_LENGTH} characters.`;
  if (termsOf(form.paymentTerms) === null)
    errors.paymentTerms = `Use whole days, from 0 to ${MAX_PAYMENT_TERMS}.`;
  if (form.notes.length > MAX_NOTES_LENGTH)
    errors.notes = `Keep it under ${MAX_NOTES_LENGTH} characters.`;
  const discount = percentError(form.discountPercent);
  const tax = percentError(form.taxRate);
  if (discount) errors.discountPercent = discount;
  if (tax) errors.taxRate = tax;
  if (previewTotals(form).subtotal < 0)
    errors.items = "The lines add up to less than zero. Take off a smaller amount.";
  return Object.assign(errors, ...form.items.map(itemErrors)) as FieldErrors;
};

export const toBillingBody = (form: BillingForm) => ({
  clientId: form.clientId ?? "",
  description: form.description.trim(),
  paymentTerms: termsOf(form.paymentTerms) ?? 0,
  taxRate: percentOf(form.taxRate) ?? 0,
  discountPercent: percentOf(form.discountPercent) ?? 0,
  notes: form.notes.trim() || null,
  items: form.items.map((item) => ({
    name: item.name.trim(),
    quantity: parseDecimal(item.quantity, QUANTITY_DECIMALS) ?? 0,
    price: parsePrice(item.price, PRICE_DECIMALS) ?? 0,
  })),
});

export const previewTotals = (form: BillingForm): InvoiceTotals => calcTotals(toBillingBody(form));

export const previewLine = (item: ItemRow): number =>
  lineTotal(
    parseDecimal(item.quantity, QUANTITY_DECIMALS) ?? 0,
    parsePrice(item.price, PRICE_DECIMALS) ?? 0,
  );
