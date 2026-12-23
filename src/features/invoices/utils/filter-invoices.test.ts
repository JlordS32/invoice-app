import { describe, expect, it } from "vitest";
import { invoice, settings, TODAY } from "../testing/fixtures";
import { buildEmail, mailtoUrl, withNumber } from "./email-text";
import { filterInvoices, toExportFilter, type InvoiceFilter } from "./filter-invoices";

const all: InvoiceFilter = { query: "", statuses: [], sort: "newest", range: "all" };
const list = [
  invoice({ id: "a", number: "INV-0009", total: 1234.5, createdAt: "2026-05-01" }),
  invoice({ id: "b", number: "INV-0010", status: "paid", createdAt: "2026-05-01" }),
  invoice({ id: "c", number: null, status: "draft", createdAt: "2025-12-31" }),
];
const idsFor = (filter: Partial<InvoiceFilter>) =>
  filterInvoices(list, { ...all, ...filter }, TODAY).map(({ id }) => id);

describe("filterInvoices", () => {
  it("searches number, client email and amount", () => {
    expect(idsFor({ query: "0010" })).toEqual(["b"]);
    expect(idsFor({ query: "$1,234" })).toEqual(["a"]);
    expect(idsFor({ query: "PAY@harbour" })).toHaveLength(3);
  });

  it("filters by status and range, newest first", () => {
    expect(idsFor({})).toEqual(["b", "a", "c"]);
    expect(idsFor({ statuses: ["draft"] })).toEqual(["c"]);
    expect(idsFor({ range: "year" })).toEqual(["b", "a"]);
  });
});

describe("toExportFilter", () => {
  it("asks the server for what the list shows", () => {
    const filter = { ...all, query: " harbour ", statuses: ["paid" as const], range: "quarter" as const };
    expect(toExportFilter(filter, TODAY, false)).toEqual({
      q: "harbour",
      status: ["paid"],
      from: "2026-04-01",
      to: "2026-06-30",
      sort: "newest",
      archived: false,
    });
  });
});

describe("email text", () => {
  it("keeps {number} until the invoice has one", () => {
    const draft = buildEmail("send", invoice({ status: "draft", number: null }), settings);
    expect(draft).toEqual({ subject: "Invoice {number}", body: "Hi Harbour Cafe, $110.00 is due." });
    expect(withNumber(draft.subject, "INV-0043")).toBe("Invoice INV-0043");
  });

  it("escapes a mailto link", () => {
    expect(mailtoUrl({ to: "a@b.example", cc: "", subject: "A & B", body: "x\ny" })).toBe(
      "mailto:a@b.example?subject=A%20%26%20B&body=x%0D%0Ay",
    );
  });
});
