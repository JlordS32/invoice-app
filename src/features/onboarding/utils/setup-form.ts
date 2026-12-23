import type { Currency, Settings, SettingsPatch } from "@shared/contract";
import { UNKNOWN_ZONE, browserPlace, guessCurrency } from "./guess-place";

export interface SetupForm {
  displayName: string;
  ownerName: string;
  currency: Currency;
  timezone: string;
  taxRegistered: boolean;
  taxId: string;
  taxLabel: string;
  taxRate: number;
  accountName: string;
  bankName: string;
  bsb: string;
  accountNumber: string;
  swift: string;
  prefix: string;
  nextNumber: number;
}

export type SetupErrors = Partial<Record<keyof SetupForm, string>>;

const PATHS: Record<keyof SetupForm, keyof Settings> = {
  displayName: "business",
  ownerName: "business",
  currency: "business",
  timezone: "business",
  taxId: "business",
  taxRegistered: "invoicing",
  taxLabel: "invoicing",
  taxRate: "invoicing",
  accountName: "banking",
  bankName: "banking",
  bsb: "banking",
  accountNumber: "banking",
  swift: "banking",
  prefix: "invoicing",
  nextNumber: "invoicing",
};

const FIELDS = Object.keys(PATHS) as (keyof SetupForm)[];
const MAX_TAX = 100;

export const toSetupForm = (settings: Settings): SetupForm =>
  Object.fromEntries(
    FIELDS.map((field) => [
      field,
      (settings[PATHS[field]] as unknown as Record<string, unknown>)[field],
    ]),
  ) as unknown as SetupForm;

export const startSetupForm = (settings: Settings, place = browserPlace()): SetupForm => {
  const form = toSetupForm(settings);
  if (form.displayName) return form;
  return {
    ...form,
    currency: guessCurrency(place) ?? form.currency,
    timezone: form.timezone === UNKNOWN_ZONE ? place.timeZone : form.timezone,
  };
};

export const toSetupPatch = (form: SetupForm): SettingsPatch => {
  const patch: Record<string, Record<string, unknown>> = {};
  for (const field of FIELDS) {
    const value = form[field];
    const section = PATHS[field];
    patch[section] = {
      ...patch[section],
      [field]: typeof value === "string" && field !== "prefix" ? value.trim() : value,
    };
  }
  return patch as SettingsPatch;
};

export const validateSetup = (form: SetupForm): SetupErrors => {
  const errors: SetupErrors = {};
  if (!form.displayName.trim()) errors.displayName = "Enter your business name";
  if (!Number.isInteger(form.nextNumber) || form.nextNumber < 1) {
    errors.nextNumber = "Enter a whole number, 1 or more";
  }
  if (form.taxRegistered && !(form.taxRate >= 0 && form.taxRate <= MAX_TAX)) {
    errors.taxRate = "Enter a percentage from 0 to 100";
  }
  return errors;
};

export const toSetupErrors = (raw: Record<string, string>): SetupErrors =>
  Object.fromEntries(
    Object.entries(raw)
      .map(([path, message]) => [path.split(".")[1], message])
      .filter(([field]) => field in PATHS),
  );
