import type { ReportSummary } from "@shared/contract";
import { beforeEach, describe, expect, it } from "vitest";
import { configure, expectError, get, makeClient, makeInvoice, patchLatest, pay, postLatest, setNow, TODAY } from "./helpers";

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
		await makeInvoice({ createdAt: "2026-06-01", markSent: false, items: lines(999) }, beta.id);
		const voided = await makeInvoice({ createdAt: "2026-06-01", items: lines(5000) }, beta.id);
		await postLatest(`/invoices/${voided.id}/void`);
		await patchLatest(`/invoices/${late.id}`, { archived: true });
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

	it("adds up tax by invoice date and by payment date for each quarter", async () => {
		const { quarters } = await summary();
		expect(quarters.map((q) => [q.from, q.to])).toEqual([
			["2026-04-01", "2026-06-30"],
			["2026-01-01", "2026-03-31"],
			["2025-10-01", "2025-12-31"],
			["2025-07-01", "2025-09-30"],
			["2025-04-01", "2025-06-30"],
			["2025-01-01", "2025-03-31"],
			["2024-10-01", "2024-12-31"],
			["2024-07-01", "2024-09-30"],
		]);
		expect(quarters[0]).toMatchObject({ invoiced: 1400.5, invoicedTax: 100, collected: 600, collectedTax: 36.36 });
		expect(quarters[1]).toMatchObject({ invoiced: 110, invoicedTax: 10, collected: 110, collectedTax: 10 });
		expect(quarters[2]).toMatchObject({ invoiced: 0, invoicedTax: 0, collected: 0, collectedTax: 0 });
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

describe("tax and days across payments", () => {
	it("splits the tax so the parts add up to all of it", async () => {
		const { id } = await makeInvoice({ createdAt: "2026-01-05", items: lines(0.95), taxRate: 10 });
		noon("2026-04-20");
		for (const [amount, day] of [[0.35, "2026-01-10"], [0.35, "2026-02-10"], [0.35, "2026-04-10"]] as const)
			await pay(id, amount, day);
		const [now, before] = (await summary()).quarters;
		expect([before?.collectedTax, now?.collectedTax]).toEqual([0.07, 0.03]);
		const taxes = (await get("/export/payments.csv")).text.trim().split("\r\n").slice(1).map((row) => Number(row.split(",")[4]));
		expect(taxes.map((tax) => Math.round(tax * 100)).reduce((a, b) => a + b)).toBe(10);
	});

	it("counts the days from the invoice date, also when it was issued later", async () => {
		noon("2026-06-10");
		const { id } = await makeInvoice({ createdAt: "2026-06-01" });
		noon("2026-06-11");
		await pay(id, 100, "2026-06-11");
		expect((await summary()).averageDaysToPay).toBe(10);
	});
});
