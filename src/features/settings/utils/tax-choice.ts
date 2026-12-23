import type { Currency, InvoicingSettings } from "@shared/contract";
import { TAX_DEFAULTS, type TaxChoice } from "../constants/region-defaults";

const isBlank = ({ taxRate }: TaxChoice) => !taxRate;

const isSame = (a: TaxChoice, b: TaxChoice) =>
  a.taxLabel === b.taxLabel && Object.is(a.taxRate, b.taxRate);

export const isUntouchedTax = (tax: TaxChoice, previous: Currency = "AUD"): boolean =>
  isBlank(tax) || isSame(tax, TAX_DEFAULTS.AUD) || isSame(tax, TAX_DEFAULTS[previous]);

export const taxFor = (tax: TaxChoice, currency: Currency, previous?: Currency): TaxChoice =>
  isUntouchedTax(tax, previous)
    ? TAX_DEFAULTS[currency]
    : { taxLabel: tax.taxLabel, taxRate: tax.taxRate };

export const switchTax = (
  taxRegistered: boolean,
  tax: TaxChoice,
  currency: Currency,
): Partial<InvoicingSettings> => {
  if (taxRegistered) return { taxRegistered, ...taxFor(tax, currency) };
  return Number.isNaN(tax.taxRate) ? { taxRegistered, taxRate: 0 } : { taxRegistered };
};
