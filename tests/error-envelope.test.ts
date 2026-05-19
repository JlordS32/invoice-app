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
	});
});
