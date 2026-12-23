import { z } from "zod";
import type { FieldErrors, SettingsDraft } from "../types/form";

const MAX_TERMS = 365;
const MAX_PADDING = 10;
const MAX_TAX = 100;
const MAX_REMINDER_DAY = 365;

const emailOrBlank = z.literal("").or(z.email("Check the email address"));
const wholeNumber = (min: number, max: number, message: string) =>
  z.number(message).int(message).min(min, message).max(max, message);

const settingsDraftSchema = z.object({
  business: z.object({
    displayName: z.string().trim().min(1, "Enter your business name"),
    email: emailOrBlank,
  }),
  invoicing: z.object({
    nextNumber: wholeNumber(1, Number.MAX_SAFE_INTEGER, "Enter a whole number, 1 or more"),
    padding: wholeNumber(1, MAX_PADDING, `Enter a whole number from 1 to ${MAX_PADDING}`),
    paymentTerms: wholeNumber(0, MAX_TERMS, `Enter a number of days from 0 to ${MAX_TERMS}`),
    taxRate: z
      .number("Enter a percentage from 0 to 100")
      .min(0, "Enter a percentage from 0 to 100")
      .max(MAX_TAX, "Enter a percentage from 0 to 100"),
  }),
  email: z.object({
    replyTo: emailOrBlank,
    subject: z.string().trim().min(1, "Enter a subject"),
    body: z.string().trim().min(1, "Enter a message"),
    reminderSubject: z.string().trim().min(1, "Enter a subject"),
    reminderBody: z.string().trim().min(1, "Enter a message"),
    reminderDays: z.array(
      wholeNumber(1, MAX_REMINDER_DAY, "Use whole days separated by commas, such as 3, 7, 14"),
    ),
  }),
});

const NESTED_FIELDS = new Set(["address"]);

const toFieldPath = (path: PropertyKey[]) =>
  path.slice(0, NESTED_FIELDS.has(String(path[1])) ? 3 : 2).join(".");

export const toFieldErrors = (issues: { path: PropertyKey[]; message: string }[]): FieldErrors =>
  issues.reduce<FieldErrors>((errors, { path, message }) => {
    const key = toFieldPath(path);
    return key in errors ? errors : { ...errors, [key]: message };
  }, {});

export const serverFieldErrors = (raw: Record<string, string>): FieldErrors =>
  toFieldErrors(
    Object.entries(raw).map(([path, message]) => ({ path: path.split("."), message })),
  );

export const validateSettings = (draft: SettingsDraft): FieldErrors => {
  const result = settingsDraftSchema.safeParse(draft);
  const errors = result.success ? {} : toFieldErrors(result.error.issues);
  if (draft.email.autoReminders && draft.email.reminderDays.length === 0) {
    errors["email.reminderDays"] ??= "Enter at least one day, or turn reminders off";
  }
  if (draft.invoicing.taxRegistered && !draft.invoicing.taxLabel.trim()) {
    errors["invoicing.taxLabel"] ??= "Enter a name, such as VAT";
  }
  if (Number.isNaN(draft.invoicing.taxRate)) errors["invoicing.taxRate"] = "Enter your tax rate";
  return errors;
};
