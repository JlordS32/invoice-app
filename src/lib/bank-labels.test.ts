import { expect, it } from "vitest";
import { bankLabels, isAustralianBank } from "./bank-labels";

it.each([
  ["Australia", "AUD", "BSB", "Account number"],
  [null, "AUD", "BSB", "Account number"],
  ["United Kingdom", "AUD", "Sort code", "Account number or IBAN"],
  [" usa ", "EUR", "Routing number", "Account number or IBAN"],
  ["", "GBP", "Sort code", "Account number or IBAN"],
  ["Austria", "EUR", "Bank code", "Account number or IBAN"],
  ["Germany", "USD", "Bank code", "Account number or IBAN"],
] as const)("names bank fields for %s in %s", (country, currency, code, account) => {
  const labels = bankLabels(country, currency);
  expect(labels.bsb).toBe(code);
  expect(labels.accountNumber).toBe(account);
});

it("knows an Australian bank", () => {
  expect(isAustralianBank("australia", "USD")).toBe(true);
  expect(isAustralianBank("New Zealand", "AUD")).toBe(false);
});
