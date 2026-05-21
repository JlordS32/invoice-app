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

describe("events api", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	it("creates and lists events newest-first with pagination shape", async () => {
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
		expect(list.body.limit).toBe(20);
		expect(list.body.offset).toBe(0);
		expect(list.body.data[0].type).toBe("payment_received");
	});

	it("filters by invoiceId", async () => {
		const inv = await request(app)
			.post("/api/v1/invoices")
			.send({
				clientId: "c_test",
				description: "F1",
				status: "pending",
				paymentTerms: 30,
				createdAt: "2026-04-01",
				paymentDue: "2026-05-01",
				items: [{ name: "x", quantity: 1, price: 10 }],
			});
		await request(app)
			.post("/api/v1/events")
			.send({ type: "invoice_sent", clientId: "c_test" });
		const res = await request(app)
			.get("/api/v1/events")
			.query({ invoiceId: inv.body.id });
		expect(res.status).toBe(200);
		expect(
			res.body.data.every(
				(e: { invoiceId: string }) => e.invoiceId === inv.body.id,
			),
		).toBe(true);
	});

	it("filters by clientId", async () => {
		await request(app)
			.post("/api/v1/events")
			.send({ type: "invoice_sent", clientId: "c_test" });
		const res = await request(app)
			.get("/api/v1/events")
			.query({ clientId: "c_test" });
		expect(
			res.body.data.every(
				(e: { clientId: string }) => e.clientId === "c_test",
			),
		).toBe(true);
	});

	it("combines type + invoiceId + clientId filters", async () => {
		const inv = await request(app)
			.post("/api/v1/invoices")
			.send({
				clientId: "c_test",
				description: "combo",
				status: "pending",
				paymentTerms: 30,
				createdAt: "2026-04-01",
				paymentDue: "2026-05-01",
				items: [{ name: "x", quantity: 1, price: 50 }],
			});
		await request(app).post(`/api/v1/invoices/${inv.body.id}/mark-paid`);
		const res = await request(app).get("/api/v1/events").query({
			type: "payment_received",
			invoiceId: inv.body.id,
			clientId: "c_test",
		});
		expect(res.body.total).toBe(1);
		expect(res.body.data[0].type).toBe("payment_received");
	});

	it("rejects unknown invoiceId filter with validation_error (not 404)", async () => {
		const res = await request(app)
			.get("/api/v1/events")
			.query({ invoiceId: "i_missing" });
		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe("validation_error");
		expect(res.body.error.details.source).toBe("query");
		expect(res.body.error.details.issues[0].path).toBe("invoiceId");
	});

	it("rejects unknown clientId filter with validation_error (not 404)", async () => {
		const res = await request(app)
			.get("/api/v1/events")
			.query({ clientId: "c_missing" });
		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe("validation_error");
		expect(res.body.error.details.issues[0].path).toBe("clientId");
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

describe("events auto-emission", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	it("emits invoice_sent on create when status is not draft", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice({ status: "pending" }));
		const list = await request(app).get("/api/v1/events");
		expect(list.body.total).toBe(1);
		expect(list.body.data[0].type).toBe("invoice_sent");
		expect(list.body.data[0].invoiceId).toBe(created.body.id);
		expect(list.body.data[0].amount).toBe(1000);
	});

	it("does not emit on draft create", async () => {
		await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice({ status: "draft" }));
		const list = await request(app).get("/api/v1/events");
		expect(list.body.total).toBe(0);
	});

	it("emits payment_received on mark-paid", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(validInvoice({ status: "pending" }));
		await request(app).post(
			`/api/v1/invoices/${created.body.id}/mark-paid`,
		);
		const paid = await request(app)
			.get("/api/v1/events")
			.query({ type: "payment_received" });
		expect(paid.body.total).toBe(1);
		expect(paid.body.data[0].invoiceId).toBe(created.body.id);
		expect(paid.body.data[0].amount).toBe(1000);
	});
});
