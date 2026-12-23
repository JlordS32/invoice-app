import { describe, expect, it } from "vitest";
import { dueLabel, termsLabel } from "./due-label";

const today = "2026-05-20";
const label = (status: "draft" | "pending" | "overdue" | "paid" | "void", paymentDue: string) =>
  dueLabel({ status, paymentDue, paidOn: status === "paid" ? "2026-05-18" : null }, today);

describe("due label", () => {
  it("never calls a draft late", () => {
    expect(label("draft", "2020-01-01")).toBe("Not sent yet");
  });

  it("says how late or how soon", () => {
    expect(label("overdue", "2026-05-19")).toBe("1 day late");
    expect(label("overdue", "2026-05-10")).toBe("10 days late");
    expect(label("pending", "2026-05-20")).toBe("Due today");
    expect(label("pending", "2026-05-22")).toBe("Due in 2 days");
  });

  it("shows closed invoices as closed", () => {
    expect(label("paid", "2026-05-01")).toBe("Paid 18 May");
    expect(label("void", "2026-05-01")).toBe("Cancelled");
  });

  it("names the terms", () => {
    expect(termsLabel(0)).toBe("Due on receipt");
    expect(termsLabel(1)).toBe("1 day to pay");
    expect(termsLabel(14)).toBe("14 days to pay");
  });
});
