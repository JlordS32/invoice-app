import { describe, expect, it } from "vitest";
import { availableActions, headerActions, wasEditedAfterSending } from "./lifecycle";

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
      "download",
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
        "download",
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
      expect(names({ status, amountDue: 0 })).toEqual(["archive", "download", "duplicate", "repeat"]);
    }
    expect(names({ status: "paid", archived: true })).toContain("unarchive");
  });
});

describe("the buttons in the header", () => {
  const input = { status: "pending", amountPaid: 0, amountDue: 100, archived: false } as const;
  const shown = (patch: Partial<Parameters<typeof availableActions>[0]>, needsResend = false) => {
    const { main, side, rest } = headerActions({ ...input, ...patch }, needsResend);
    expect([...rest]).not.toContain(main);
    expect([...rest]).not.toContain(side);
    return [main, side];
  };

  it("shows one main action and the most useful second one", () => {
    expect(shown({ status: "draft" })).toEqual(["send", "edit"]);
    expect(shown({})).toEqual(["record-payment", "edit"]);
    expect(shown({}, true)).toEqual(["record-payment", "send"]);
    expect(shown({ status: "overdue" })).toEqual(["record-payment", "remind"]);
    expect(shown({ status: "partial", amountPaid: 40 })).toEqual(["record-payment", "remind"]);
    expect(shown({ status: "paid", amountDue: 0 })).toEqual(["download", "duplicate"]);
  });
});

describe("an older version at the client", () => {
  const edited = { type: "invoice_edited" } as const;
  const emailed = { type: "invoice_emailed" } as const;

  it("is only claimed when the last change came after the last send", () => {
    expect(wasEditedAfterSending({ status: "pending" }, [edited, emailed])).toBe(true);
    expect(wasEditedAfterSending({ status: "pending" }, [emailed, edited])).toBe(false);
    expect(wasEditedAfterSending({ status: "draft" }, [edited])).toBe(false);
    expect(wasEditedAfterSending({ status: "paid" }, [edited, emailed])).toBe(false);
  });
});
