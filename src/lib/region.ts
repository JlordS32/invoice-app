import type { Currency } from "@shared/contract";

export type Region = "au" | "uk" | "us" | "other";

const COUNTRY_PATTERNS: [Exclude<Region, "other">, RegExp][] = [
  ["au", /^(au|aus|australia)$/i],
  ["uk", /^(uk|gb|gbr|u\.k\.|united kingdom|great britain|england|scotland|wales|northern ireland)$/i],
  ["us", /^(us|usa|u\.s\.|u\.s\.a\.|united states|united states of america|america)$/i],
];

const REGION_OF_CURRENCY: Partial<Record<Currency, Region>> = {
  AUD: "au",
  GBP: "uk",
  USD: "us",
};

const TAX_ID_LABELS: Record<Region, string> = {
  au: "ABN",
  uk: "VAT number",
  us: "Tax ID",
  other: "Tax ID",
};

export const regionOf = (country: string | null | undefined, currency: Currency): Region => {
  const place = country?.trim();
  if (!place) return REGION_OF_CURRENCY[currency] ?? "other";
  return COUNTRY_PATTERNS.find(([, pattern]) => pattern.test(place))?.[0] ?? "other";
};

export const taxIdLabel = (country: string | null | undefined, currency: Currency): string =>
  TAX_ID_LABELS[regionOf(country, currency)];
