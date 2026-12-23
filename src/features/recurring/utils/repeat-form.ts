import type {
  Frequency,
  InvoiceDetail,
  RecurringDto,
  RecurringInput,
  RecurringPatch,
  Settings,
} from "@shared/contract";
import {
  billingFrom,
  blankBilling,
  toBillingBody,
  validateBilling,
  type BillingForm,
  type FieldErrors,
} from "@/features/invoices";
import { isDay } from "@/lib/date";
import { nextDateAfter } from "./next-date";

export interface RepeatForm extends BillingForm {
  frequency: Frequency;
  nextDate: string;
  endDate: string;
  active: boolean;
}

const DEFAULT_FREQUENCY: Frequency = "monthly";

export const blankRepeat = (settings: Settings, today: string): RepeatForm => ({
  ...blankBilling(settings.invoicing, null),
  frequency: DEFAULT_FREQUENCY,
  nextDate: today,
  endDate: "",
  active: true,
});

export const repeatFromInvoice = (invoice: InvoiceDetail, today: string): RepeatForm => ({
  ...billingFrom(invoice, invoice.client.id),
  frequency: DEFAULT_FREQUENCY,
  nextDate: nextDateAfter(invoice.createdAt, DEFAULT_FREQUENCY, today),
  endDate: "",
  active: true,
});

export const repeatToForm = (repeat: RecurringDto): RepeatForm => ({
  ...billingFrom(repeat, repeat.clientId),
  frequency: repeat.frequency,
  nextDate: repeat.nextDate,
  endDate: repeat.endDate ?? "",
  active: repeat.active,
});

export const validateRepeat = (form: RepeatForm): FieldErrors => {
  const errors = validateBilling(form);
  if (!isDay(form.nextDate)) errors.nextDate = "Choose the next date.";
  if (form.endDate && !isDay(form.endDate)) errors.endDate = "Choose a real date, or leave it empty.";
  else if (form.active && form.endDate && form.endDate < form.nextDate)
    errors.endDate = "The end date is before the next date.";
  return errors;
};

export const toRepeatInput = (form: RepeatForm): RecurringInput => ({
  ...toBillingBody(form),
  frequency: form.frequency,
  nextDate: form.nextDate,
  endDate: form.endDate || null,
  active: form.active,
});

type RepeatChanges = Omit<RecurringPatch, "version">;

export const changedRepeatFields = (before: RepeatForm, after: RepeatForm): RepeatChanges => {
  const old = toRepeatInput(before);
  const next = toRepeatInput(after);
  const isChanged = (key: string) =>
    JSON.stringify(old[key as keyof RecurringInput]) !==
    JSON.stringify(next[key as keyof RecurringInput]);
  return Object.fromEntries(Object.entries(next).filter(([key]) => isChanged(key)));
};
