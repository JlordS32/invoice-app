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

describe("validation error envelope", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	it("returns structured issues with path + code", async () => {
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

describe("invoice edge cases", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	it("rejects paymentDue before createdAt on create", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(
				validInvoice({
					createdAt: "2026-04-10",
					paymentDue: "2026-04-01",
				}),
			);
		expect(res.status).toBe(400);
		expect(res.body.error.details.issues[0].path).toBe("paymentDue");
	});

	it("rejects both clientId and inline client", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice({ client: { name: "Inline" } }));
		expect(res.status).toBe(400);
	});

	it("rejects status=overdue on create (overdue is derived)", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice({ status: "overdue" }));
		expect(res.status).toBe(400);
	});

	it("rejects zero/negative quantities", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(
				validInvoice({
					items: [{ name: "X", quantity: 0, price: 10 }],
				}),
			);
		expect(res.status).toBe(400);
	});

	it("trims whitespace from description", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice({ description: "  spaced  " }));
		expect(res.status).toBe(201);
		expect(res.body.description).toBe("spaced");
	});

	it("404s mark-paid on missing invoice", async () => {
		const res = await request(app).post(
			"/api/v1/invoices/i_missing/mark-paid",
		);
		expect(res.status).toBe(404);
		expect(res.body.error.code).toBe("invoice_not_found");
	});

	it("409s on mark-paid when already paid", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice());
		await request(app).post(
			`/api/v1/invoices/${created.body.id}/mark-paid`,
		);
		const again = await request(app).post(
			`/api/v1/invoices/${created.body.id}/mark-paid`,
		);
		expect(again.status).toBe(409);
		expect(again.body.error.code).toBe("invoice_already_paid");
	});

	it("409s on mark-paid when draft", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice({ status: "draft" }));
		const res = await request(app).post(
			`/api/v1/invoices/${created.body.id}/mark-paid`,
		);
		expect(res.status).toBe(409);
		expect(res.body.error.code).toBe("invoice_not_payable");
	});

	it("rejects PATCH that pushes paymentDue before createdAt", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice());
		const res = await request(app)
			.patch(`/api/v1/invoices/${created.body.id}`)
			.send({ paymentDue: "2026-03-01" });
		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe("invalid_date_range");
	});
});

describe("pagination", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	it("clients returns total + limit + offset", async () => {
		for (let i = 0; i < 3; i++) {
			await request(app)
				.post("/api/v1/clients")
				.send({ name: `Client ${i}` });
		}
		const res = await request(app)
			.get("/api/v1/clients")
			.query({ limit: 2, offset: 1 });
		expect(res.body.total).toBe(4);
		expect(res.body.limit).toBe(2);
		expect(res.body.offset).toBe(1);
		expect(res.body.data).toHaveLength(2);
	});

	it("rejects limit out of range", async () => {
		const res = await request(app)
			.get("/api/v1/clients")
			.query({ limit: 999 });
		expect(res.status).toBe(400);
		expect(res.body.error.details.source).toBe("query");
	});
});

describe("events", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	it("creates and lists events newest-first", async () => {
		await request(app)
			.post("/api/v1/events")
			.send({ type: "invoice_sent", clientId: "c_test", amount: 100 });
		await new Promise((r) => setTimeout(r, 5));
		await request(app).post("/api/v1/events").send({
			type: "payment_received",
			clientId: "c_test",
			amount: 200,
		});
		const list = await request(app).get("/api/v1/events");
		expect(list.body.total).toBe(2);
		expect(list.body.data[0].type).toBe("payment_received");
	});

	it("filters by type", async () => {
		await request(app)
			.post("/api/v1/events")
			.send({ type: "invoice_sent", clientId: "c_test" });
		await request(app)
			.post("/api/v1/events")
			.send({ type: "payment_received", clientId: "c_test" });
		const res = await request(app)
			.get("/api/v1/events")
			.query({ type: "invoice_sent" });
		expect(res.body.data).toHaveLength(1);
		expect(res.body.data[0].type).toBe("invoice_sent");
	});

	it("rejects bad event type", async () => {
		const res = await request(app)
			.post("/api/v1/events")
			.send({ type: "yelling_at_clouds" });
		expect(res.status).toBe(400);
	});

	it("rejects event with unknown invoiceId", async () => {
		const res = await request(app)
			.post("/api/v1/events")
			.send({ type: "payment_received", invoiceId: "i_missing" });
		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe("invalid_invoice");
	});

	it("rejects event with unknown clientId", async () => {
		const res = await request(app)
			.post("/api/v1/events")
			.send({ type: "invoice_sent", clientId: "c_missing" });
		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe("invalid_client");
	});
});
