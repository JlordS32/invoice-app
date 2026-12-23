import { describe, expect, it } from "vitest";
import { draftsText, dueNow, nextDateAfter } from "./next-date";

describe("next repeat date", () => {
  it("is the first repeat after today", () => {
    expect(nextDateAfter("2026-05-01", "monthly", "2026-05-20")).toBe("2026-06-01");
    expect(nextDateAfter("2026-01-10", "monthly", "2026-05-20")).toBe("2026-06-10");
    expect(nextDateAfter("2026-05-18", "fortnightly", "2026-05-20")).toBe("2026-06-01");
    expect(nextDateAfter("2025-06-01", "yearly", "2026-06-01")).toBe("2027-06-01");
  });

  it("keeps the end of the month without skipping a month", () => {
    expect(nextDateAfter("2026-01-31", "monthly", "2026-02-10")).toBe("2026-02-28");
    expect(nextDateAfter("2026-01-31", "monthly", "2026-03-10")).toBe("2026-03-31");
    expect(nextDateAfter("2026-11-30", "quarterly", "2026-12-01")).toBe("2027-02-28");
  });
});

describe("drafts that are due now", () => {
  const monthly = { nextDate: "2026-01-10", endDate: null, frequency: "monthly" } as const;

  it("counts every missed date up to today or the end date", () => {
    expect(dueNow(monthly, "2026-01-09").most).toBe(0);
    expect(dueNow(monthly, "2026-01-10").most).toBe(1);
    expect(dueNow(monthly, "2026-05-20").most).toBe(5);
    expect(dueNow({ ...monthly, endDate: "2026-03-10" }, "2026-05-20").most).toBe(3);
    expect(dueNow({ ...monthly, frequency: "weekly" }, "2026-05-20").most).toBe(19);
    expect(dueNow({ ...monthly, nextDate: "" }, "2026-05-20").most).toBe(0);
  });

  it("says so when a short month hides which day it repeats on", () => {
    const ending = { ...monthly, nextDate: "2026-02-28" };
    expect(draftsText(dueNow(ending, "2026-03-29"))).toBe("1 or 2 drafts");
    expect(draftsText(dueNow(ending, "2026-03-31"))).toBe("2 drafts");
    expect(draftsText(dueNow(ending, "2026-03-01"))).toBe("1 draft");
  });
});
