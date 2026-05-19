import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, insertClient, resetDb } from "./helpers.js";

const buildPayload = (overrides: Record<string, unknown> = {}) => ({
	clientId: "c_test",
	description: "Test project",
	status: "pending",
	paymentTerms: 30,
	createdAt: "2026-04-01",
	paymentDue: "2026-05-01",
	items: [
		{ name: "Discovery", quantity: 1, price: 1000 },
		{ name: "Design", quantity: 2, price: 500 },
	],
	...overrides,
});

describe("invoices - core", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	it("creates invoice with totals derived from items", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(buildPayload());
		expect(res.status).toBe(201);
		expect(res.body.total).toBe(2000);
		expect(res.body.items).toHaveLength(2);
		expect(res.body.client.id).toBe("c_test");
	});

	it("derives overdue from paymentDue at read time", async () => {
		await request(app)
			.post("/api/v1/invoices")
			.send(
				buildPayload({
					status: "pending",
					createdAt: "2020-01-01",
					paymentDue: "2020-02-01",
				}),
			);
		const list = await request(app).get("/api/v1/invoices");
		expect(list.body.data[0].status).toBe("overdue");
		expect(list.body.data[0].storedStatus).toBe("pending");
	});

	it("rejects invoice without clientId or inline client", async () => {
		const payload = buildPayload();
		delete (payload as Record<string, unknown>).clientId;
		const res = await request(app).post("/api/v1/invoices").send(payload);
		expect(res.status).toBe(400);
	});

	it("marks an invoice paid", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(buildPayload());
		const paid = await request(app).post(
			`/api/v1/invoices/${created.body.id}/mark-paid`,
		);
		expect(paid.body.status).toBe("paid");
		expect(paid.body.storedStatus).toBe("paid");
	});

	it("filters by status and search", async () => {
		await request(app)
			.post("/api/v1/invoices")
			.send(buildPayload({ description: "Re-branding" }));
		await request(app)
			.post("/api/v1/invoices")
			.send(
				buildPayload({ status: "draft", description: "Logo concept" }),
			);

		const drafts = await request(app)
			.get("/api/v1/invoices")
			.query({ status: "draft" });
		expect(drafts.body.data).toHaveLength(1);
		expect(drafts.body.data[0].description).toBe("Logo concept");

		const search = await request(app)
			.get("/api/v1/invoices")
			.query({ q: "rand" });
		expect(search.body.data).toHaveLength(1);
		expect(search.body.data[0].description).toBe("Re-branding");
	});

	it("deletes an invoice and cascades items", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(buildPayload());
		const id = created.body.id;
		const del = await request(app).delete(`/api/v1/invoices/${id}`);
		expect(del.status).toBe(204);
		const fetched = await request(app).get(`/api/v1/invoices/${id}`);
		expect(fetched.status).toBe(404);
	});
});

describe("invoices - validation", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	it("rejects paymentDue before createdAt on create", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(
				buildPayload({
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
			.send(buildPayload({ client: { name: "Inline" } }));
		expect(res.status).toBe(400);
	});

	it("rejects status=overdue on create (overdue is derived)", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(buildPayload({ status: "overdue" }));
		expect(res.status).toBe(400);
	});

	it("rejects zero/negative quantities", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(
				buildPayload({
					items: [{ name: "X", quantity: 0, price: 10 }],
				}),
			);
		expect(res.status).toBe(400);
	});

	it("trims whitespace from description", async () => {
		const res = await request(app)
			.post("/api/v1/invoices")
			.send(buildPayload({ description: "  spaced  " }));
		expect(res.status).toBe(201);
		expect(res.body.description).toBe("spaced");
	});
});

describe("invoices - state transitions", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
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
			.send(buildPayload());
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
			.send(buildPayload({ status: "draft" }));
		const res = await request(app).post(
			`/api/v1/invoices/${created.body.id}/mark-paid`,
		);
		expect(res.status).toBe(409);
		expect(res.body.error.code).toBe("invoice_not_payable");
	});
});

describe("invoices - PATCH", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	it("rejects PATCH that pushes paymentDue before createdAt", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(buildPayload());
		const res = await request(app)
			.patch(`/api/v1/invoices/${created.body.id}`)
			.send({ paymentDue: "2026-03-01" });
		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe("invalid_date_range");
	});

	it("rejects PATCH that includes status (must use mark-paid)", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(buildPayload());
		const res = await request(app)
			.patch(`/api/v1/invoices/${created.body.id}`)
			.send({ status: "paid" });
		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe("validation_error");
		const hasUnrecognised = res.body.error.details.issues.some(
			(i: { code: string; message: string }) =>
				i.code === "unrecognized_keys" && i.message.includes("status"),
		);
		expect(hasUnrecognised).toBe(true);
	});

	it("rejects PATCH that includes clientId reassignment", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(buildPayload());
		const res = await request(app)
			.patch(`/api/v1/invoices/${created.body.id}`)
			.send({ clientId: "c_other" });
		expect(res.status).toBe(400);
	});

	it("replaces items + recomputes total on PATCH", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(buildPayload());
		const res = await request(app)
			.patch(`/api/v1/invoices/${created.body.id}`)
			.send({ items: [{ name: "Solo", quantity: 3, price: 250 }] });
		expect(res.status).toBe(200);
		expect(res.body.items).toHaveLength(1);
		expect(res.body.total).toBe(750);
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

	it("invoices returns total + limit + offset", async () => {
		for (let i = 0; i < 3; i++) {
			await request(app).post("/api/v1/invoices").send(buildPayload());
		}
		const res = await request(app)
			.get("/api/v1/invoices")
			.query({ limit: 2, offset: 0 });
		expect(res.body.total).toBe(3);
		expect(res.body.data).toHaveLength(2);
	});
});
