import type { RecurringInput } from "@shared/contract";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { recurringService } from "@/features/recurring";
import { dueDates } from "@/features/recurring/recurring.schedule";
import { configure, expectError, get, makeClient, patchLatest, post, remove, setNow } from "./helpers";

const noon = (day: string) => setNow(`${day}T02:00:00Z`);
let clientId: string;

beforeEach(async () => {
	noon("2026-01-15");
	configure();
	clientId = (await makeClient()).id;
});

const input = (overrides: Partial<RecurringInput> = {}): RecurringInput => ({
	clientId,
	description: "Support",
	notes: null,
	frequency: "monthly",
	nextDate: "2026-01-31",
	endDate: null,
	active: true,
	paymentTerms: 14,
	taxRate: 10,
	discountPercent: 0,
	items: [{ name: "Hours", quantity: 1.5, price: 99.99 }],
	...overrides,
});

const drafts = async () => (await get("/invoices?sort=oldest")).body.data;
const dates = async () => (await drafts()).map((i: { createdAt: string }) => i.createdAt);
const runOn = (day: string) => {
	noon(day);
	recurringService.run();
};

describe("repeat invoices", () => {
	it("makes one draft per passed date, at the end of each month", async () => {
		const res = await post("/recurring", input());
		expect(res.status).toBe(201);
		expect(res.body).toMatchObject({ clientName: "Acme", total: 164.99, nextDate: "2026-01-31", lastInvoiceId: null });
		runOn("2026-01-30");
		expect(await dates()).toEqual([]);
		runOn("2026-01-31");
		runOn("2026-01-31");
		expect(await dates()).toEqual(["2026-01-31"]);
		runOn("2026-04-01");
		expect(await dates()).toEqual(["2026-01-31", "2026-02-28", "2026-03-31"]);
		const [first] = await drafts();
		expect(first).toMatchObject({ status: "draft", number: null, paymentDue: "2026-02-14", total: 164.99 });
		const [repeat] = (await get("/recurring")).body;
		expect(repeat.nextDate).toBe("2026-04-30");
		expect(repeat.lastInvoiceId).toBe((await drafts())[2].id);
	});

	it("keeps the month end when other details are saved", async () => {
		const { id } = (await post("/recurring", input())).body;
		runOn("2026-02-01");
		await patchLatest(`/recurring/${id}`, input({ nextDate: "2026-02-28", description: "New" }));
		runOn("2026-03-01");
		expect((await get("/recurring")).body[0]).toMatchObject({ description: "New", nextDate: "2026-03-31" });
	});

	it("makes one for every date after a long break, quickly", async () => {
		await post("/recurring", input({ frequency: "weekly", nextDate: "2026-01-16" }));
		const start = performance.now();
		runOn("2033-08-26");
		expect(performance.now() - start).toBeLessThan(10_000);
		const made = (await get("/invoices?sort=oldest&limit=1000")).body.data.map((i: { createdAt: string }) => i.createdAt);
		expect(made).toHaveLength(398);
		expect([made[0], made[1], made.at(-1)]).toEqual(["2026-01-16", "2026-01-23", "2033-08-26"]);
		runOn("2033-08-26");
		expect((await get("/invoices")).body.total).toBe(398);
	});

	it("refuses more than 400 at once instead of skipping some", async () => {
		const res = await post("/recurring", input({ frequency: "weekly", nextDate: "2015-01-01" }));
		expectError(res, 400, "too_many_repeats");
		expect(res.body.error.userMessage).toContain("577 drafts");
		expect((await get("/recurring")).body).toEqual([]);
		await post("/recurring", input({ frequency: "weekly", nextDate: "2026-01-16" }));
		const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
		runOn("2036-01-01");
		expect(String(log.mock.calls[0]?.[1])).toMatch(/at most 400/);
		log.mockRestore();
		expect(await dates()).toEqual([]);
		expect((await get("/recurring")).body[0]).toMatchObject({ nextDate: "2026-01-16", active: true });
	});

	it("always comes to an end, even with a broken day of the month", () => {
		const row = { nextDate: "2026-01-31", endDate: null, frequency: "monthly", anchorDay: 0 } as const;
		expect(dueDates(row, "2026-06-01")).toEqual({ dates: ["2026-01-31"], nextDate: "2026-01-31", isFinished: true });
	});

	it.each([
		["fortnightly", "2026-02-14"],
		["quarterly", "2026-04-30"],
		["yearly", "2027-01-31"],
	] as const)("steps %s", async (frequency, nextDate) => {
		await post("/recurring", input({ frequency }));
		runOn("2026-01-31");
		expect((await get("/recurring")).body[0].nextDate).toBe(nextDate);
	});

	it("stops at the end date and while paused", async () => {
		const { id } = (await post("/recurring", input({ endDate: "2026-02-28" }))).body;
		runOn("2026-06-01");
		expect(await dates()).toEqual(["2026-01-31", "2026-02-28"]);
		expect((await get("/recurring")).body[0].active).toBe(false);
		expectError(await patchLatest(`/recurring/${id}`, { active: true }), 400, "validation_error");
		await post("/recurring", input({ active: false, nextDate: "2026-05-01" }));
		runOn("2026-06-02");
		expect(await dates()).toHaveLength(2);
	});

	it("makes today's draft as soon as it is saved", async () => {
		const res = await post("/recurring", input({ nextDate: "2026-01-15" }));
		expect(res.body).toMatchObject({ nextDate: "2026-02-15" });
		expect(res.body.lastInvoiceId).toBe((await drafts())[0].id);
		await remove(`/invoices/${res.body.lastInvoiceId}`);
		expect((await get("/recurring")).body[0].lastInvoiceId).toBeNull();
	});

	it("checks its input", async () => {
		expectError(await post("/recurring", input({ endDate: "2026-01-01" })), 400, "validation_error");
		expectError(await post("/recurring", input({ clientId: "nobody" })), 400, "invalid_client");
		expectError(await patchLatest("/recurring/nope", { active: false }), 404, "recurring_not_found");
		const { id } = (await post("/recurring", input())).body;
		expectError(await remove(`/clients/${clientId}`), 409, "client_in_use");
		expect((await remove(`/recurring/${id}`)).status).toBe(204);
		expect((await remove(`/clients/${clientId}`)).status).toBe(204);
	});
});
