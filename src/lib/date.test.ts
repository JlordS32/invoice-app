import { describe, expect, it } from "vitest";
import { addDays, dayInZone, daysBetween, isDay, monthLabel, quarterOf } from "./date";

describe("calendar days", () => {
  it("adds days across months, years, leap days and clock changes", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-10-03", 2)).toBe("2026-10-05");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("leaves an unfinished date alone instead of crashing", () => {
    expect(addDays("", 7)).toBe("");
    expect(addDays("2026-05-01", Number.NaN)).toBe("2026-05-01");
    expect(daysBetween("", "2026-05-01")).toBe(0);
  });

  it("counts days between dates", () => {
    expect(daysBetween("2026-05-01", "2026-05-15")).toBe(14);
    expect(daysBetween("2026-05-15", "2026-05-01")).toBe(-14);
    expect(daysBetween("2026-04-01", "2026-10-31")).toBe(213);
  });

  it("knows real days", () => {
    expect(isDay("2026-02-28")).toBe(true);
    expect(isDay("2026-02-30")).toBe(false);
    expect(isDay("")).toBe(false);
  });

  it("labels months and quarters", () => {
    expect(monthLabel("2026-05")).toBe("May");
    expect(monthLabel("2026-05", true)).toBe("May 2026");
    expect(quarterOf("2026-03-31")).toBe(1);
    expect(quarterOf("2026-10-01")).toBe(4);
  });

  it("reads a moment in the business time zone", () => {
    const lateEvening = Date.UTC(2026, 4, 1, 20, 0);
    expect(dayInZone(lateEvening, "Australia/Sydney")).toBe("2026-05-02");
    expect(dayInZone(lateEvening, "UTC")).toBe("2026-05-01");
  });
});
