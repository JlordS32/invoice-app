import type { BankingSettings, Currency } from "@shared/contract";
import { regionOf, type Region } from "./region";

type BankLabels = Record<keyof BankingSettings, string>;

const CODE_LABELS: Record<Region, string> = {
  au: "BSB",
  uk: "Sort code",
  us: "Routing number",
  other: "Bank code",
};

export const isAustralianBank = (country: string | null | undefined, currency: Currency) =>
  regionOf(country, currency) === "au";

export const bankLabels = (
  country: string | null | undefined,
  currency: Currency,
): BankLabels => {
  const region = regionOf(country, currency);
  return {
    accountName: "Account name",
    bankName: "Bank",
    bsb: CODE_LABELS[region],
    accountNumber: region === "au" ? "Account number" : "Account number or IBAN",
    swift: "SWIFT / BIC",
    payId: "PayID",
  };
};
