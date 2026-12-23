import type { BankingSettings, Currency } from "@shared/contract";

type BankLabels = Record<keyof BankingSettings, string>;
type BankRegion = "au" | "uk" | "us" | "other";

const COUNTRY_PATTERNS: [Exclude<BankRegion, "other">, RegExp][] = [
  ["au", /^(au|aus|australia)$/i],
  ["uk", /^(uk|gb|gbr|u\.k\.|united kingdom|great britain|england|scotland|wales|northern ireland)$/i],
  ["us", /^(us|usa|u\.s\.|u\.s\.a\.|united states|united states of america|america)$/i],
];

const REGION_OF_CURRENCY: Partial<Record<Currency, BankRegion>> = {
  AUD: "au",
  GBP: "uk",
  USD: "us",
};

const CODE_LABELS: Record<BankRegion, string> = {
  au: "BSB",
  uk: "Sort code",
  us: "Routing number",
  other: "Bank code",
};

const bankRegion = (country: string | null | undefined, currency: Currency): BankRegion => {
  const place = country?.trim();
  if (!place) return REGION_OF_CURRENCY[currency] ?? "other";
  return COUNTRY_PATTERNS.find(([, pattern]) => pattern.test(place))?.[0] ?? "other";
};

export const isAustralianBank = (country: string | null | undefined, currency: Currency) =>
  bankRegion(country, currency) === "au";

export const bankLabels = (
  country: string | null | undefined,
  currency: Currency,
): BankLabels => {
  const region = bankRegion(country, currency);
  return {
    accountName: "Account name",
    bankName: "Bank",
    bsb: CODE_LABELS[region],
    accountNumber: region === "au" ? "Account number" : "Account number or IBAN",
    swift: "SWIFT / BIC",
    payId: "PayID",
  };
};
