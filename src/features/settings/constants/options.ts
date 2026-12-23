import { CURRENCIES, type Currency } from "@shared/contract";

const CURRENCY_NAMES: Record<Currency, string> = {
  AUD: "Australian dollar",
  NZD: "New Zealand dollar",
  USD: "US dollar",
  EUR: "Euro",
  GBP: "British pound",
  CAD: "Canadian dollar",
  SGD: "Singapore dollar",
  PHP: "Philippine peso",
};

export const CURRENCY_OPTIONS = CURRENCIES.map((value) => ({
  value,
  label: `${value} - ${CURRENCY_NAMES[value]}`,
}));

export const TIMEZONE_OPTIONS = ["UTC", ...Intl.supportedValuesOf("timeZone")].map((value) => ({
  value,
  label: value.replaceAll("_", " "),
}));
