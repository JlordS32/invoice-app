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

describe("invoices", () => {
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
		const id = created.body.id;
		const paid = await request(app).post(
			`/api/v1/invoices/${id}/mark-paid`,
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
