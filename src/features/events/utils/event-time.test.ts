import { describe, expect, it } from "vitest";
import { eventTime } from "./event-time";

const ZONE = "Australia/Sydney";
const EARLY_MORNING = Date.UTC(2026, 4, 1, 20, 5);

describe("event time", () => {
  it("uses the business day, not the browser day", () => {
    expect(eventTime(EARLY_MORNING, "2026-05-02", ZONE)).toMatch(/^Today, 6:05/);
    expect(eventTime(EARLY_MORNING, "2026-05-03", ZONE)).toMatch(/^Yesterday, 6:05/);
    expect(eventTime(EARLY_MORNING, "2026-06-03", ZONE)).toMatch(/^02 May 2026, 6:05/);
  });
});
