import type { ReportSummary } from "@shared/contract";
import { beforeEach, describe, expect, it } from "vitest";
import { configure, expectError, get, makeClient, makeInvoice, patch, pay, post, setNow, TODAY } from "./helpers";

const noon = (day: string) => setNow(`${day}T02:00:00Z`);
const summary = async (months = 6): Promise<ReportSummary> =>
	(await get(`/reports/summary?months=${months}`)).body;
const lines = (price: number) => [{ name: "Work", quantity: 1, price }];

beforeEach(() => {
	noon(TODAY);
	configure();
});

describe("report on nothing", () => {
	it("has zeroes and nulls, and every month and day", async () => {
		const report = await summary();
		expect(report).toMatchObject({
			today: TODAY,
			currency: "AUD",
			outstanding: { amount: 0, count: 0 },
			overdue: { amount: 0, count: 0 },
			drafts: { amount: 0, count: 0 },
			collected: { thisMonth: 0, lastMonth: 0, thisQuarter: 0, lastQuarter: 0, allTime: 0 },
			averageDaysToPay: null,
			paidOnTimePercent: null,
			activeClients: 0,
			topClients: [],
		});
		expect(report.monthly.map((m) => m.month)).toEqual(["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06"]);
		expect(report.daily).toHaveLength(31 + 28 + 31 + 30 + 31 + 15);
		expect(report.statuses).toHaveLength(6);
		expect((await summary(12)).monthly).toHaveLength(12);
		expectError(await get("/reports/summary?months=7"), 400, "validation_error");
	});
});

describe("report worked out by hand", () => {
	beforeEach(async () => {
		noon("2026-03-02");
		const acme = await makeClient();
		const beta = await makeClient({ name: "Beta" });
		const early = await makeInvoice({ createdAt: "2026-03-02", paymentDue: "2026-03-16", items: lines(100), taxRate: 10 }, acme.id);
		noon("2026-03-12");
		await pay(early.id, 110, "2026-03-12");

		noon("2026-05-01");
		const late = await makeInvoice({ createdAt: "2026-05-01", paymentDue: "2026-05-08", items: lines(200) }, beta.id);
		noon("2026-06-02");
		await pay(late.id, 50, "2026-05-10");
		await pay(late.id, 150, "2026-05-26");

		noon("2026-06-01");
		const part = await makeInvoice({ createdAt: "2026-04-01", paymentDue: "2026-04-10", items: lines(1000), taxRate: 10 }, acme.id);
		await pay(part.id, 400, "2026-06-01");
		await makeInvoice({ createdAt: "2026-05-20", paymentDue: "2026-06-01", items: lines(70) }, beta.id);
		await makeInvoice({ createdAt: "2026-06-01", paymentDue: "2026-06-15", items: lines(30.5) }, beta.id);
		await makeInvoice({ createdAt: "2026-06-01", issue: false, items: lines(999) }, beta.id);
		const voided = await makeInvoice({ createdAt: "2026-06-01", items: lines(5000) }, beta.id);
		await post(`/invoices/${voided.id}/void`);
		await patch(`/invoices/${late.id}`, { archived: true });
		noon(TODAY);
	});

	it("adds up what is owed", async () => {
		const report = await summary();
		expect(report.outstanding).toEqual({ amount: 800.5, count: 3 });
		expect(report.overdue).toEqual({ amount: 770, count: 2 });
		expect(report.drafts).toEqual({ amount: 999, count: 1 });
		expect(report.aging).toEqual([
			{ id: "current", amount: 30.5, count: 1 },
			{ id: "1-30", amount: 70, count: 1 },
			{ id: "31-60", amount: 0, count: 0 },
			{ id: "61+", amount: 700, count: 1 },
		]);
		expect(report.statuses).toEqual([
			{ status: "draft", amount: 999, count: 1 },
			{ status: "pending", amount: 30.5, count: 1 },
			{ status: "partial", amount: 0, count: 0 },
			{ status: "overdue", amount: 770, count: 2 },
			{ status: "paid", amount: 310, count: 2 },
			{ status: "void", amount: 5000, count: 1 },
		]);
	});

	it("puts money in the month it arrived", async () => {
		const report = await summary();
		expect(report.collected).toEqual({
			thisMonth: 400,
			lastMonth: 200,
			thisQuarter: 600,
			lastQuarter: 110,
			allTime: 710,
		});
		expect(report.monthly).toEqual([
			{ month: "2026-01", invoiced: 0, collected: 0, tax: 0 },
			{ month: "2026-02", invoiced: 0, collected: 0, tax: 0 },
			{ month: "2026-03", invoiced: 110, collected: 110, tax: 10 },
			{ month: "2026-04", invoiced: 1100, collected: 0, tax: 100 },
			{ month: "2026-05", invoiced: 270, collected: 200, tax: 0 },
			{ month: "2026-06", invoiced: 30.5, collected: 400, tax: 0 },
		]);
		const days = report.daily.filter((d) => d.collected > 0);
		expect(days).toEqual([
			{ date: "2026-03-12", collected: 110 },
			{ date: "2026-05-10", collected: 50 },
			{ date: "2026-05-26", collected: 150 },
			{ date: "2026-06-01", collected: 400 },
		]);
	});

	it("measures how clients pay: 10 and 25 days, one of two on time", async () => {
		expect(await summary()).toMatchObject({ averageDaysToPay: 17.5, paidOnTimePercent: 50 });
	});

	it("ranks clients by what was invoiced", async () => {
		const report = await summary();
		expect(report.activeClients).toBe(2);
		expect(report.topClients.map(({ id: _, ...rest }) => rest)).toEqual([
			{ name: "Acme", invoiced: 1210, outstanding: 700 },
			{ name: "Beta", invoiced: 300.5, outstanding: 100.5 },
		]);
	});
});
