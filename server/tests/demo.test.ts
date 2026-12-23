import { beforeEach, describe, expect, it } from "vitest";
import { env } from "@/config/env";
import { configure, EMAIL, expectError, get, makeClient, NOW, patch, post, postLatest, setNow, TODAY } from "./helpers";

beforeEach(() => setNow(NOW));

describe("sample data", () => {
	it("fills an empty workspace with dates near today", async () => {
		expect((await post("/demo")).status).toBe(204);
		expect((await get("/system")).body).toMatchObject({ demo: true, empty: false, setupComplete: true });
		const invoices = (await get("/invoices?limit=1000")).body;
		expect(invoices.total).toBe(34);
		const statuses = new Set(invoices.data.map((i: { status: string }) => i.status));
		expect([...statuses].sort()).toEqual(["draft", "overdue", "paid", "partial", "pending", "void"]);
		const days = invoices.data.map((i: { createdAt: string }) => i.createdAt).sort();
		expect(days[0] > "2024-07-20" && days.at(-1) <= TODAY).toBe(true);
		const clients = (await get("/clients")).body;
		expect(clients.total).toBe(9);
		for (const { email } of clients.data) expect(email).toMatch(/@example\.com$/);
		expect((await get("/recurring")).body).toHaveLength(1);
		const settings = (await get("/settings")).body;
		expect(settings.banking).toMatchObject({ bankName: "Example Bank", bsb: "000-000", accountNumber: "12345678" });
		expect(settings.invoicing.nextNumber).toBe(34);
		const report = (await get("/reports/summary")).body;
		expect(report.collected.allTime).toBeGreaterThan(0);
		for (const quarter of report.quarters) {
			expect(quarter.invoiced).toBeGreaterThan(0);
			expect(quarter.collected).toBeGreaterThan(0);
			expect(quarter.collectedTax).toBeCloseTo(quarter.collected / 11, 0);
		}
	});

	it("never sends email", async () => {
		await post("/demo");
		env.SMTP_URL = "smtp://127.0.0.1:1";
		env.MAIL_FROM = "a@example.com";
		const { data } = (await get("/invoices?status=overdue")).body;
		for (const path of [`/invoices/${data[0].id}/send`, `/invoices/${data[0].id}/remind`])
			expectError(await postLatest(path, EMAIL), 409, "demo_mode");
		expectError(await post("/email/test", { to: "a@example.com" }), 409, "demo_mode");
	});

	it("is only for an empty workspace, and only samples can be cleared", async () => {
		await makeClient();
		expectError(await post("/demo"), 409, "workspace_not_empty");
		expectError(await post("/demo/clear"), 409, "not_demo");
		expect((await get("/clients")).body.total).toBe(1);
	});

	it("puts the earlier settings back when cleared", async () => {
		configure({ business: { displayName: "Mine" }, invoicing: { nextNumber: 50 } });
		await post("/demo");
		expectError(await post("/demo"), 409, "workspace_not_empty");
		await patch("/settings", { business: { displayName: "Changed" } });
		expect((await post("/demo/clear")).status).toBe(204);
		expect((await get("/settings")).body).toMatchObject({ business: { displayName: "Mine" }, invoicing: { nextNumber: 50 } });
		expect((await get("/system")).body).toMatchObject({ demo: false, empty: true });
		expect((await get("/events")).body.total).toBe(0);
	});
});
