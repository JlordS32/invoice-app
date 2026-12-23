import { expect, it } from "vitest";
import { invoiceFixture } from "@/lib/test-fixtures";
import { buildGreeting, firstName } from "./greeting";
import { toWorkLists } from "./work-lists";

const invoice = (id: string, changes: Partial<typeof invoiceFixture>) => ({
  ...invoiceFixture,
  id,
  ...changes,
});

it("sorts invoices into late, due soon and drafts", () => {
  const lists = toWorkLists(
    [
      invoice("late", { status: "overdue", paymentDue: "2026-06-10" }),
      invoice("later", { status: "overdue", paymentDue: "2026-05-10" }),
      invoice("soon", { status: "partial", paymentDue: "2026-06-29" }),
      invoice("far", { paymentDue: "2026-06-30" }),
      invoice("draft", { status: "draft" }),
      invoice("paid", { status: "paid" }),
    ],
    "2026-06-15",
  );
  expect(lists.overdue.map((i) => i.id)).toEqual(["later", "late"]);
  expect(lists.dueSoon.map((i) => i.id)).toEqual(["soon"]);
  expect(lists.drafts.map((i) => i.id)).toEqual(["draft"]);
});

it("greets by time and first name", () => {
  expect(buildGreeting(9)).toBe("Good morning");
  expect(buildGreeting(20)).toBe("Good evening");
  expect(firstName("  Rosa Lind ")).toBe("Rosa");
});
