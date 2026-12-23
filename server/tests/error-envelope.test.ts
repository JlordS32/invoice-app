import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, insertClient, resetDb } from "./helpers.js";

const validInvoice = (overrides: Record<string, unknown> = {}) => ({
	clientId: "c_test",
	description: "Test project",
	status: "pending",
	paymentTerms: 30,
	createdAt: "2026-04-01",
	paymentDue: "2026-05-01",
	items: [{ name: "Discovery", quantity: 1, price: 1000 }],
	...overrides,
});

describe("error envelope", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	it("returns structured issues with path + code on body validation", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice({ description: "", paymentTerms: -1 }));
		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe("validation_error");
		expect(res.body.error.details.source).toBe("body");
		const paths = res.body.error.details.issues.map(
			(i: { path: string }) => i.path,
		);
		expect(paths).toContain("description");
		expect(paths).toContain("paymentTerms");
		for (const issue of res.body.error.details.issues) {
			expect(typeof issue.code).toBe("string");
			expect(typeof issue.message).toBe("string");
		}
	});

	it("flags query validation failures with source=query", async () => {
		const res = await request(app)
			.get("/api/v1/clients")
			.query({ limit: 999 });
		expect(res.status).toBe(400);
		expect(res.body.error.details.source).toBe("query");
	});

	it("maps malformed JSON to invalid_json", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.set("content-type", "application/json")
			.send("{ this is not json");
		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe("invalid_json");
	});

	it("includes method+path in 404 message", async () => {
		const res = await request(app).get("/api/v1/nope");
		expect(res.status).toBe(404);
		expect(res.body.error.code).toBe("not_found");
		expect(res.body.error.message).toContain("/api/v1/nope");
		expect(res.body.error.userMessage).toBe("That endpoint doesn't exist.");
	});

	it("strips ?query from 404 path", async () => {
		const res = await request(app).get("/api/v1/nope?token=secret");
		expect(res.body.error.message).not.toContain("token=secret");
	});

	it("issues carry frontend label for known field paths", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice({ description: "", paymentTerms: -1 }));
		const byPath = Object.fromEntries(
			res.body.error.details.issues.map(
				(i: { path: string; label?: string }) => [i.path, i.label],
			),
		);
		expect(byPath.description).toBe("Description");
		expect(byPath.paymentTerms).toBe("Payment terms");
	});

	it("nested item paths normalise to items[].field for label lookup", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(
				validInvoice({
					items: [{ name: "", quantity: 0, price: -1 }],
				}),
			);
		const issue = res.body.error.details.issues.find(
			(i: { path: string }) => i.path === "items.0.name",
		);
		expect(issue?.label).toBe("Item name");
	});

	it("validation envelope includes userMessage", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice({ description: "" }));
		expect(res.body.error.userMessage).toBe("Some fields need attention.");
	});

	it("404 invoice not_found returns userMessage and id in details", async () => {
		const res = await request(app).get("/api/v1/invoices/i_missing");
		expect(res.status).toBe(404);
		expect(res.body.error.code).toBe("invoice_not_found");
		expect(res.body.error.userMessage).toBe(
			"We couldn't find that invoice.",
		);
		expect(res.body.error.details).toEqual({ id: "i_missing" });
	});

	it("409 invoice_not_payable carries hint + structured details", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice({ status: "draft" }));
		const res = await request(app).post(
			`/api/v1/invoices/${created.body.id}/mark-paid`,
		);
		expect(res.status).toBe(409);
		expect(res.body.error.code).toBe("invoice_not_payable");
		expect(typeof res.body.error.hint).toBe("string");
		expect(res.body.error.details.storedStatus).toBe("draft");
		expect(res.body.error.details.id).toBe(created.body.id);
	});

	it("batch_too_large carries hint and details.max + details.received", async () => {
		const ids = Array.from({ length: 101 }, (_, i) => `c_${i}`);
		const res = await request(app)
			.post("/api/v1/clients:batchArchive")
			.send({ ids });
		expect(res.body.error.code).toBe("batch_too_large");
		expect(res.body.error.userMessage).toContain("100");
		expect(res.body.error.hint).toBeDefined();
		expect(res.body.error.details.max).toBe(100);
		expect(res.body.error.details.received).toBe(101);
	});
});
