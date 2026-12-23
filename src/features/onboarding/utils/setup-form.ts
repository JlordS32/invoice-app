import type { Currency, Settings, SettingsPatch } from "@shared/contract";
import { paperSizeFor, taxFor } from "@/features/settings";
import { UNKNOWN_ZONE, browserPlace, guessCurrency } from "./guess-place";

export interface SetupForm {
  displayName: string;
  ownerName: string;
  currency: Currency;
  timezone: string;
  email: string;
  street: string;
  city: string;
  postCode: string;
  country: string;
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

const PATHS: Record<keyof SetupForm, string> = {
  displayName: "business.displayName",
  ownerName: "business.ownerName",
  currency: "business.currency",
  timezone: "business.timezone",
  email: "business.email",
  street: "business.address.street",
  city: "business.address.city",
  postCode: "business.address.postCode",
  country: "business.address.country",
  taxId: "business.taxId",
  taxRegistered: "invoicing.taxRegistered",
  taxLabel: "invoicing.taxLabel",
  taxRate: "invoicing.taxRate",
  accountName: "banking.accountName",
  bankName: "banking.bankName",
  bsb: "banking.bsb",
  accountNumber: "banking.accountNumber",
  swift: "banking.swift",
  prefix: "invoicing.prefix",
  nextNumber: "invoicing.nextNumber",
};

type Tree = { [key: string]: unknown };

const readPath = (source: object, path: string): unknown =>
  path.split(".").reduce<unknown>((part, key) => (part as Tree)[key], source);

const writePath = (target: Tree, path: string, value: unknown) => {
  const keys = path.split(".");
  const last = keys.pop() ?? path;
  const parent = keys.reduce<Tree>((part, key) => (part[key] ??= {}) as Tree, target);
  parent[last] = value;
};

const FIELDS = Object.keys(PATHS) as (keyof SetupForm)[];
const TAX_FIELDS: (keyof SetupForm)[] = ["taxLabel", "taxRate"];
const MAX_TAX = 100;

export const toSetupForm = (settings: Settings): SetupForm =>
  Object.fromEntries(
    FIELDS.map((field) => [field, readPath(settings, PATHS[field])]),
  ) as unknown as SetupForm;

export const withCurrency = (form: SetupForm, currency: Currency): SetupForm => ({
  ...form,
  ...taxFor(form, currency, form.currency),
  currency,
});

export const startSetupForm = (settings: Settings, place = browserPlace()): SetupForm => {
  const form = toSetupForm(settings);
  if (form.displayName) return form;
  return {
    ...withCurrency(form, guessCurrency(place) ?? form.currency),
    timezone: form.timezone === UNKNOWN_ZONE ? place.timeZone : form.timezone,
  };
};

export const toSetupPatch = (form: SetupForm): SettingsPatch => {
  const patch: Tree = {
    template: { paperSize: paperSizeFor(form.currency) },
  };
  for (const field of FIELDS) {
    if (!form.taxRegistered && TAX_FIELDS.includes(field)) continue;
    const value = form[field];
    const isText = typeof value === "string" && field !== "prefix";
    writePath(patch, PATHS[field], isText ? value.trim() : value);
  }
  return patch as SettingsPatch;
};

export const validateSetup = (form: SetupForm): SetupErrors => {
  const errors: SetupErrors = {};
  if (!form.displayName.trim()) errors.displayName = "Enter your business name";
  if (!Number.isInteger(form.nextNumber) || form.nextNumber < 1) {
    errors.nextNumber = "Enter a whole number, 1 or more";
  }
  if (form.taxRegistered && !form.taxLabel.trim()) errors.taxLabel = "Enter a name, such as VAT";
  if (form.taxRegistered && Number.isNaN(form.taxRate)) errors.taxRate = "Enter your tax rate";
  else if (form.taxRegistered && !(form.taxRate >= 0 && form.taxRate <= MAX_TAX)) {
    errors.taxRate = "Enter a percentage from 0 to 100";
  }
  return errors;
};

export const CONTACT_FIELDS = ["email", "street", "city", "postCode", "country"] as const;

export const senderOf = ({ email, street, city, postCode, country }: SetupForm) => ({
  email: email.trim(),
  address: { street, city, postCode, country },
});

export const toSetupErrors = (raw: Record<string, string>): SetupErrors =>
  Object.fromEntries(
    FIELDS.filter((field) => raw[PATHS[field]]).map((field) => [field, raw[PATHS[field]]]),
  );
