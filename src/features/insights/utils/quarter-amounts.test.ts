import { expect, it } from "vitest";
import { quarterAmounts } from "./quarter-amounts";

const quarter = {
  from: "2026-10-01",
  to: "2026-12-31",
  invoiced: 1100.3,
  invoicedTax: 100.03,
  collected: 550,
  collectedTax: 50,
};

it("splits a quarter into sales, tax and total for each basis", () => {
  expect(quarterAmounts(quarter, "invoice")).toEqual({ sales: 1000.27, tax: 100.03, total: 1100.3 });
  expect(quarterAmounts(quarter, "payment")).toEqual({ sales: 500, tax: 50, total: 550 });
});
