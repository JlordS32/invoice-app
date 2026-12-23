import type { RecurringInput } from "@shared/contract";
import { beforeEach, describe, expect, it } from "vitest";
import { recurringService } from "@/features/recurring";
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

	it("makes at most the last 12 after a long break", async () => {
		await post("/recurring", input({ frequency: "weekly", nextDate: "2026-01-16" }));
		runOn("2026-12-31");
		const made = await dates();
		expect(made).toHaveLength(12);
		expect(made.at(-1)).toBe("2026-12-25");
		runOn("2026-12-31");
		expect(await dates()).toHaveLength(12);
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
