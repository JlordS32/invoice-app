import { expect, it } from "vitest";
import type { RecurringDto } from "@shared/contract";
import { changedRepeatFields, repeatToForm } from "./repeat-form";

const repeat = {
  clientId: "c1",
  description: "Support",
  notes: null,
  frequency: "monthly",
  nextDate: "2026-06-01",
  endDate: null,
  active: true,
  paymentTerms: 14,
  taxRate: 10,
  discountPercent: 0,
  items: [{ name: "Hours", quantity: 2, price: 50 }],
} as unknown as RecurringDto;

it("sends only the fields that changed", () => {
  const form = repeatToForm(repeat);
  expect(changedRepeatFields(form, form)).toEqual({});
  expect(changedRepeatFields(form, { ...form, description: "Care", endDate: "2027-01-01" })).toEqual({
    description: "Care",
    endDate: "2027-01-01",
  });
});
