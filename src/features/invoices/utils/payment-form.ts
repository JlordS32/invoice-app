import type { InvoiceSummary, PaymentMethod } from "@shared/contract";
import { isDay } from "@/lib/date";
import { fmtMoney } from "@/lib/format";
import { PRICE_DECIMALS } from "../constants/form";
import type { FieldErrors } from "../types/billing-form";
import { parseDecimal } from "./number-input";

export interface PaymentForm {
  amount: string;
  date: string;
  method: PaymentMethod;
  note: string;
}

export const amountOf = (form: PaymentForm): number =>
  parseDecimal(form.amount, PRICE_DECIMALS) ?? 0;

export const validatePayment = (
  form: PaymentForm,
  invoice: Pick<InvoiceSummary, "amountDue" | "currency">,
  today: string,
): FieldErrors => {
  const errors: FieldErrors = {};
  const amount = parseDecimal(form.amount, PRICE_DECIMALS);
  if (amount === null) errors.amount = "Use an amount such as 120 or 99.50.";
  else if (amount <= 0) errors.amount = "Must be more than 0.";
  else if (amount > invoice.amountDue)
    errors.amount = `Only ${fmtMoney(invoice.amountDue, invoice.currency)} is still owed.`;
  if (!isDay(form.date)) errors.date = "Choose the day the money arrived.";
  else if (form.date > today) errors.date = "This day has not happened yet.";
  return errors;
};
