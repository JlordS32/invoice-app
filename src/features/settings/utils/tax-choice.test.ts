import { expect, it } from "vitest";
import { paperSizeFor } from "../constants/region-defaults";
import { switchTax, taxFor } from "./tax-choice";

const seeded = { taxLabel: "GST", taxRate: 10 };

it.each([
  ["AUD", "GST", 10],
  ["NZD", "GST", 15],
  ["GBP", "VAT", 20],
  ["SGD", "GST", 9],
  ["PHP", "VAT", 12],
  ["CAD", "GST", 5],
  ["EUR", "VAT", Number.NaN],
  ["USD", "Sales tax", Number.NaN],
  ["SEK", "VAT", Number.NaN],
  ["INR", "GST", Number.NaN],
  ["HKD", "Tax", Number.NaN],
] as const)("starts %s with %s at %s", (currency, taxLabel, taxRate) => {
  expect(switchTax(true, seeded, currency)).toEqual({ taxRegistered: true, taxLabel, taxRate });
});

it("keeps a tax the owner has already chosen", () => {
  const own = { taxLabel: "HST", taxRate: 13 };
  expect(taxFor(own, "CAD")).toEqual(own);
  expect(switchTax(false, own, "CAD")).toEqual({ taxRegistered: false });
});

it("does not leave a blank rate behind when tax is turned off", () => {
  expect(switchTax(false, { taxLabel: "VAT", taxRate: Number.NaN }, "EUR")).toEqual({
    taxRegistered: false,
    taxRate: 0,
  });
});

it("uses Letter in the US and Canada and A4 elsewhere", () => {
  expect([paperSizeFor("USD"), paperSizeFor("CAD"), paperSizeFor("GBP")]).toEqual([
    "letter",
    "letter",
    "a4",
  ]);
});
