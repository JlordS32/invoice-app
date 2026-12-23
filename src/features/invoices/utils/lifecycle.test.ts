import { describe, expect, it } from "vitest";
import { availableActions } from "./lifecycle";

const names = (input: Partial<Parameters<typeof availableActions>[0]>) =>
  [
    ...availableActions({
      status: "pending",
      amountPaid: 0,
      amountDue: 100,
      archived: false,
      ...input,
    }),
  ].sort();

describe("what an invoice allows", () => {
  it("lets a draft be changed, sent and deleted, never voided or paid", () => {
    expect(names({ status: "draft" })).toEqual([
      "archive",
      "delete",
      "duplicate",
      "edit",
      "mark-sent",
      "repeat",
      "send",
    ]);
  });

  it("lets an open invoice be paid, reminded, edited and voided", () => {
    for (const status of ["pending", "overdue"] as const) {
      expect(names({ status })).toEqual([
        "archive",
        "duplicate",
        "edit",
        "record-payment",
        "remind",
        "repeat",
        "send",
        "void",
      ]);
    }
  });

  it("locks editing and voiding once money arrived", () => {
    const part = names({ status: "partial", amountPaid: 40, amountDue: 60 });
    expect(part).toContain("record-payment");
    expect(part).not.toContain("edit");
    expect(part).not.toContain("void");
  });

  it("offers nothing to collect on paid and void invoices", () => {
    for (const status of ["paid", "void"] as const) {
      expect(names({ status, amountDue: 0 })).toEqual(["archive", "duplicate", "repeat"]);
    }
    expect(names({ status: "paid", archived: true })).toContain("unarchive");
  });
});
