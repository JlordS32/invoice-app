import { describe, expect, it } from "vitest";
import {
	addDays,
	addMonths,
	dayAt,
	daysBetween,
	firstOfQuarter,
	isCalendarDay,
	isZone,
} from "@/utils/calendar";
import { configure, get, makeInvoice, setNow } from "./helpers";

describe("calendar", () => {
	it("knows real dates", () => {
		expect(isCalendarDay("2028-02-29")).toBe(true);
		for (const day of ["2026-02-29", "2026-02-30", "2026-13-01", "2026-1-1", "tomorrow", "2026-06-01T00:00"])
			expect(isCalendarDay(day)).toBe(false);
	});

	it("keeps month ends", () => {
		expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
		expect(addMonths("2026-02-28", 1, 31)).toBe("2026-03-31");
		expect(addMonths("2026-12-15", 1)).toBe("2027-01-15");
		expect(addMonths("2026-01-01", -1)).toBe("2025-12-01");
	});

	it("counts days across clock changes", () => {
		expect(addDays("2026-04-04", 2)).toBe("2026-04-06");
		expect(daysBetween("2026-03-01", "2026-04-01")).toBe(31);
		expect(firstOfQuarter("2026-06-15")).toBe("2026-04-01");
	});

	it("checks zone names", () => {
		expect(isZone("Australia/Sydney")).toBe(true);
		expect(isZone("Mars/Olympus")).toBe(false);
		expect(isZone("+10:00")).toBe(false);
	});

	it("finds the day in the zone, not in UTC", () => {
		const sydneyMorning = Date.parse("2026-06-14T21:30:00Z");
		expect(dayAt(sydneyMorning, "Australia/Sydney")).toBe("2026-06-15");
		expect(dayAt(sydneyMorning, "America/Los_Angeles")).toBe("2026-06-14");
		expect(dayAt(Date.parse("2026-06-15T05:00:00Z"), "America/Los_Angeles")).toBe("2026-06-14");
	});
});

describe("business day", () => {
	it("turns an invoice overdue at midnight in the business time zone", async () => {
		setNow("2026-06-14T13:59:00Z");
		configure();
		const { id } = await makeInvoice({ paymentDue: "2026-06-14" });
		expect((await get(`/invoices/${id}`)).body.status).toBe("pending");

		setNow("2026-06-14T21:30:00Z");
		expect((await get(`/invoices/${id}`)).body.status).toBe("overdue");
		expect((await get("/system")).body.today).toBe("2026-06-15");

		configure({ business: { timezone: "America/Los_Angeles" } });
		expect((await get(`/invoices/${id}`)).body.status).toBe("pending");
		expect((await get("/invoices?status=overdue")).body.total).toBe(0);
		expect((await get("/system")).body).toMatchObject({
			today: "2026-06-14",
			timezone: "America/Los_Angeles",
		});
	});
});
