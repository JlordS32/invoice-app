import type { Currency } from "@shared/contract";
import { MONTH_NAMES } from "./date";

const LOCALE = "en-AU";
const THOUSAND = 1_000;
const MILLION = 1_000_000;
const AUSTRALIA = /^(au|aus|australia)$/i;
const HAS_TAX_LABEL = /^(abn|acn|tax|vat|gst|ein|tin|nzbn)\b/i;
const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

const money = (n: number, currency: Currency, options: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    ...options,
  }).format(n === 0 ? 0 : n);

export const fmtMoney = (n: number, currency: Currency): string =>
  money(n, currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtMoneyShort = (n: number, currency: Currency): string => {
  const size = Math.abs(n);
  const short = (divisor: number, maximumFractionDigits: number) =>
    money(n / divisor, currency, { minimumFractionDigits: 0, maximumFractionDigits });
  if (size >= MILLION - THOUSAND / 20) return `${short(MILLION, 1)}m`;
  if (size >= THOUSAND - 0.5) return `${short(THOUSAND, 1)}k`;
  return short(1, 0);
};

export const fmtQuantity = (n: number): string =>
  n.toLocaleString(LOCALE, { maximumFractionDigits: 3 });

export const fmtDateShort = (iso: string): string => {
  const match = DAY_PATTERN.exec(iso);
  const month = match ? MONTH_NAMES[Number(match[2]) - 1] : undefined;
  return match && month ? `${match[3]} ${month}` : "-";
};

export const fmtDate = (iso: string): string => {
  const short = fmtDateShort(iso);
  return short === "-" ? short : `${short} ${iso.slice(0, 4)}`;
};

export const isAustralian = (country: string | null, currency: Currency): boolean => {
  const place = country?.trim();
  return place ? AUSTRALIA.test(place) : currency === "AUD";
};

export const fmtTaxId = (taxId: string, country: string | null, currency: Currency): string => {
  if (HAS_TAX_LABEL.test(taxId.trim())) return taxId;
  return `${isAustralian(country, currency) ? "ABN" : "Tax ID"} ${taxId}`;
};

const NOT_LETTER_OR_DIGIT = /[^\p{L}\p{N}]/gu;

export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .map((word) => word.replace(NOT_LETTER_OR_DIGIT, ""))
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => [...word][0] ?? "")
    .join("")
    .toUpperCase() || "-";
