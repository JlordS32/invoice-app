import { expect, it } from "vitest";
import { clientFixture, invoiceFixture } from "@/lib/test-fixtures";
import { findResults } from "./results";

const find = (query: string) => findResults(query, [invoiceFixture], [clientFixture]);

it("lists actions and pages before anything is typed", () => {
  expect(find("").map((r) => r.group)).not.toContain("Invoices");
  expect(find("")[0]).toMatchObject({ label: "New invoice", to: "/invoices?new=1" });
});

it("finds an invoice by number, client or work", () => {
  for (const query of ["0006", "bakery shop", "SIGN"]) {
    expect(find(query)[0]).toMatchObject({ to: "/invoices/i1" });
  }
});

it("ignores accents", () => {
  expect(find("zoe").map((r) => r.to)).toContain("/clients/c1");
});

it("returns nothing for an unknown word", () => {
  expect(find("xylophone")).toEqual([]);
});
