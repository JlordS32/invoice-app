import { describe, expect, it } from "vitest";
import type { InvoiceForm } from "../types/billing-form";
import { previewTotals } from "./billing-form";
import {
  changeDueDate,
  changeIssueDate,
  changeTerms,
  toInvoiceInput,
  validateInvoice,
} from "./invoice-form";
import { newItemRow } from "./item-rows";

const form = (patch: Partial<InvoiceForm> = {}): InvoiceForm => ({
  clientId: "client-1",
  description: "Design",
  createdAt: "2026-05-01",
  paymentDue: "2026-05-15",
  paymentTerms: "14",
  taxRate: "10",
  discountPercent: "",
  notes: "",
  items: [newItemRow({ name: "Hours", quantity: 7.5, price: 95.33 })],
  ...patch,
});

describe("invoice dates and terms", () => {
  it("moves the due date with the invoice date and the terms", () => {
    expect(changeIssueDate(form(), "2026-06-01")).toEqual({
      createdAt: "2026-06-01",
      paymentDue: "2026-06-15",
    });
    expect(changeTerms(form(), "45")).toEqual({ paymentTerms: "45", paymentDue: "2026-06-15" });
  });

  it("works out the terms from a custom due date", () => {
    expect(changeDueDate(form(), "2026-05-20")).toEqual({
      paymentDue: "2026-05-20",
      paymentTerms: "19",
    });
  });

  it("survives a cleared date", () => {
    expect(changeIssueDate(form(), "")).toEqual({ createdAt: "" });
    expect(changeDueDate(form(), "")).toEqual({ paymentDue: "" });
    expect(changeTerms(form({ createdAt: "" }), "7")).toEqual({ paymentTerms: "7" });
    expect(validateInvoice(form({ createdAt: "", paymentDue: "" }))).toEqual({
      createdAt: "Choose the invoice date.",
      paymentDue: "Choose the due date.",
    });
  });
});

describe("invoice checks", () => {
  it("accepts a good form and sends numbers", () => {
    expect(validateInvoice(form())).toEqual({});
    expect(toInvoiceInput(form())).toMatchObject({
      clientId: "client-1",
      paymentTerms: 14,
      taxRate: 10,
      discountPercent: 0,
      notes: null,
      items: [{ name: "Hours", quantity: 7.5, price: 95.33 }],
    });
  });

  it("names every wrong field", () => {
    const errors = validateInvoice(
      form({
        clientId: null,
        paymentDue: "2026-04-01",
        taxRate: "120",
        items: [{ key: "a", name: " ", quantity: "0", price: "abc" }],
      }),
    );
    expect(Object.keys(errors).sort()).toEqual([
      "clientId",
      "items.0.name",
      "items.0.price",
      "items.0.quantity",
      "paymentDue",
      "taxRate",
    ]);
  });

  it("previews the same total while a line is half typed", () => {
    const half = form({ items: [...form().items, newItemRow()] });
    expect(previewTotals(half)).toEqual(previewTotals(form()));
    expect(previewTotals(form()).total).toBe(786.48);
  });
});
