import type { Currency, InvoicingSettings, TemplateSettings } from "@shared/contract";

export type TaxChoice = Pick<InvoicingSettings, "taxLabel" | "taxRate">;

const ASK = Number.NaN;

export const TAX_DEFAULTS: Record<Currency, TaxChoice> = {
  AUD: { taxLabel: "GST", taxRate: 10 },
  NZD: { taxLabel: "GST", taxRate: 15 },
  USD: { taxLabel: "Sales tax", taxRate: ASK },
  EUR: { taxLabel: "VAT", taxRate: ASK },
  GBP: { taxLabel: "VAT", taxRate: 20 },
  CAD: { taxLabel: "GST", taxRate: 5 },
  SGD: { taxLabel: "GST", taxRate: 9 },
  PHP: { taxLabel: "VAT", taxRate: 12 },
};

const LETTER_CURRENCIES: Currency[] = ["USD", "CAD"];

export const paperSizeFor = (currency: Currency): TemplateSettings["paperSize"] =>
  LETTER_CURRENCIES.includes(currency) ? "letter" : "a4";
