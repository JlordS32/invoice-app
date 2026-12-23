import type { InvoiceDetail, InvoiceInput, Settings } from "@shared/contract";
import { addDays, daysBetween, isDay } from "@/lib/date";
import { MAX_PAYMENT_TERMS } from "../constants/form";
import type { FieldErrors, InvoiceForm } from "../types/billing-form";
import {
  billingFrom,
  blankBilling,
  termsOf,
  toBillingBody,
  validateBilling,
} from "./billing-form";

export const blankInvoiceForm = (
  settings: Settings,
  today: string,
  clientId: string | null,
): InvoiceForm => ({
  ...blankBilling(settings.invoicing, clientId),
  createdAt: today,
  paymentDue: addDays(today, settings.invoicing.paymentTerms),
});

export const invoiceToForm = (invoice: InvoiceDetail): InvoiceForm => ({
  ...billingFrom(invoice, invoice.client.id),
  createdAt: invoice.createdAt,
  paymentDue: invoice.paymentDue,
});

export const changeIssueDate = (form: InvoiceForm, createdAt: string): Partial<InvoiceForm> => {
  const terms = termsOf(form.paymentTerms);
  if (!isDay(createdAt) || terms === null) return { createdAt };
  return { createdAt, paymentDue: addDays(createdAt, terms) };
};

export const changeTerms = (form: InvoiceForm, paymentTerms: string): Partial<InvoiceForm> => {
  const terms = termsOf(paymentTerms);
  if (terms === null || !isDay(form.createdAt)) return { paymentTerms };
  return { paymentTerms, paymentDue: addDays(form.createdAt, terms) };
};

export const changeDueDate = (form: InvoiceForm, paymentDue: string): Partial<InvoiceForm> => {
  if (!isDay(paymentDue) || !isDay(form.createdAt)) return { paymentDue };
  const days = daysBetween(form.createdAt, paymentDue);
  return days < 0 ? { paymentDue } : { paymentDue, paymentTerms: String(days) };
};

export const validateInvoice = (form: InvoiceForm): FieldErrors => {
  const errors = validateBilling(form);
  if (!isDay(form.createdAt)) errors.createdAt = "Choose the invoice date.";
  if (!isDay(form.paymentDue)) errors.paymentDue = "Choose the due date.";
  else if (isDay(form.createdAt)) {
    const days = daysBetween(form.createdAt, form.paymentDue);
    if (days < 0) errors.paymentDue = "The due date is before the invoice date.";
    if (days > MAX_PAYMENT_TERMS)
      errors.paymentDue = `Must be within ${MAX_PAYMENT_TERMS} days of the invoice date.`;
  }
  return errors;
};

export const toInvoiceInput = (form: InvoiceForm): InvoiceInput => ({
  ...toBillingBody(form),
  createdAt: form.createdAt,
  paymentDue: form.paymentDue,
});
