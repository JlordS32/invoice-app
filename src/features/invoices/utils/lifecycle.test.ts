import { describe, expect, it } from "vitest";
import {
  availableActions,
  headerActions,
  isWaitingToBeSent,
  sendLabel,
  wasEditedAfterSending,
} from "./lifecycle";

const SENT_AT = 1;

const names = (input: Partial<Parameters<typeof availableActions>[0]>) =>
  [
    ...availableActions({
      status: "pending",
      amountPaid: 0,
      amountDue: 100,
      archived: false,
      sentAt: SENT_AT,
      ...input,
    }),
  ].sort();

describe("what an invoice allows", () => {
  it("lets a draft be changed, sent and deleted, never voided or paid", () => {
    expect(names({ status: "draft", sentAt: null })).toEqual([
      "archive",
      "delete",
      "download",
      "duplicate",
      "edit",
      "mark-sent",
      "repeat",
      "send",
      "view",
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
        "view",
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

  it("asks to finish sending, not to remind, while nothing was sent", () => {
    expect(names({ sentAt: null })).toContain("mark-sent");
    expect(names({ sentAt: null })).not.toContain("remind");
    expect(isWaitingToBeSent({ status: "pending", sentAt: null })).toBe(true);
    expect(isWaitingToBeSent({ status: "draft", sentAt: null })).toBe(false);
  });

  it("names the send button after what it does", () => {
    expect(sendLabel({ status: "draft", sentAt: null })).toBe("Send");
    expect(sendLabel({ status: "overdue", sentAt: null })).toBe("Finish sending");
    expect(sendLabel({ status: "pending", sentAt: SENT_AT })).toBe("Send again");
    expect(sendLabel({ status: "paid", sentAt: SENT_AT })).toBe("Send a copy");
  });

  it("offers nothing to collect on paid and void invoices", () => {
    const still = ["archive", "download", "duplicate", "repeat"];
    expect(names({ status: "paid", amountDue: 0 })).toEqual([...still, "send", "view"]);
    expect(names({ status: "void", amountDue: 0 })).toEqual([...still, "view"]);
    expect(names({ status: "paid", archived: true })).toContain("unarchive");
  });
});

describe("the buttons in the header", () => {
  const input = { status: "pending", amountPaid: 0, amountDue: 100, archived: false, sentAt: SENT_AT } as const;
  const shown = (patch: Partial<Parameters<typeof availableActions>[0]>, needsResend = false) => {
    const { main, side, rest } = headerActions({ ...input, ...patch }, needsResend);
    expect([...rest]).not.toContain(main);
    expect([...rest]).not.toContain(side);
    return [main, side];
  };

  it("shows one main action and the most useful second one", () => {
    expect(shown({ status: "draft", sentAt: null })).toEqual(["send", "edit"]);
    expect(shown({})).toEqual(["record-payment", "edit"]);
    expect(shown({}, true)).toEqual(["record-payment", "send"]);
    expect(shown({ status: "overdue" })).toEqual(["record-payment", "remind"]);
    expect(shown({ status: "partial", amountPaid: 40 })).toEqual(["record-payment", "remind"]);
    expect(shown({ status: "paid", amountDue: 0 })).toEqual(["download", "send"]);
    expect(shown({ sentAt: null })).toEqual(["send", "record-payment"]);
  });
});

describe("an older version at the client", () => {
  const edited = { type: "invoice_edited" } as const;
  const emailed = { type: "invoice_emailed" } as const;

  it("is only claimed when the last change came after the last send", () => {
    const pending = { status: "pending", sentAt: SENT_AT } as const;
    expect(wasEditedAfterSending(pending, [edited, emailed])).toBe(true);
    expect(wasEditedAfterSending(pending, [emailed, edited])).toBe(false);
    expect(wasEditedAfterSending({ status: "draft", sentAt: null }, [edited])).toBe(false);
    expect(wasEditedAfterSending({ status: "pending", sentAt: null }, [edited])).toBe(false);
  });

  it("stays on a paid invoice until it is sent again or marked as sent", () => {
    const paid = { status: "paid", sentAt: SENT_AT } as const;
    expect(wasEditedAfterSending(paid, [edited, emailed])).toBe(true);
    expect(wasEditedAfterSending(paid, [{ type: "invoice_marked_sent" }, edited])).toBe(false);
  });
});
