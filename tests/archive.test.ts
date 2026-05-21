import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, insertClient, resetDb } from "./helpers.js";

const buildInvoice = (overrides: Record<string, unknown> = {}) => ({
	clientId: "c_test",
	description: "Test project",
	status: "pending",
	paymentTerms: 30,
	createdAt: "2026-04-01",
	paymentDue: "2026-05-01",
	items: [{ name: "Discovery", quantity: 1, price: 1000 }],
	...overrides,
});

describe("archive flag - clients", () => {
	beforeEach(() => resetDb());

	it("defaults archived to false on create", async () => {
		const res = await request(app)
			.post("/api/v1/clients")
			.send({ name: "Alpha" });
		expect(res.status).toBe(201);
		expect(res.body.archived).toBe(false);
	});

	it("PATCH archives + unarchives", async () => {
		const created = await request(app)
			.post("/api/v1/clients")
			.send({ name: "Alpha" });
		const archived = await request(app)
			.patch(`/api/v1/clients/${created.body.id}`)
			.send({ archived: true });
		expect(archived.body.archived).toBe(true);

		const unarchived = await request(app)
			.patch(`/api/v1/clients/${created.body.id}`)
			.send({ archived: false });
		expect(unarchived.body.archived).toBe(false);
	});

	it("filters list by archived bucket", async () => {
		const a = await request(app)
			.post("/api/v1/clients")
			.send({ name: "Alpha" });
		const b = await request(app)
			.post("/api/v1/clients")
			.send({ name: "Beta" });
		await request(app)
			.patch(`/api/v1/clients/${b.body.id}`)
			.send({ archived: true });

		const active = await request(app)
			.get("/api/v1/clients")
			.query({ archived: "false" });
		expect(active.body.total).toBe(1);
		expect(active.body.data[0].id).toBe(a.body.id);

		const archived = await request(app)
			.get("/api/v1/clients")
			.query({ archived: "true" });
		expect(archived.body.total).toBe(1);
		expect(archived.body.data[0].id).toBe(b.body.id);

		const all = await request(app)
			.get("/api/v1/clients")
			.query({ archived: "all" });
		expect(all.body.total).toBe(2);

		const none = await request(app).get("/api/v1/clients");
		expect(none.body.total).toBe(2);
	});
});

describe("archive flag - invoices", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	it("defaults archived to false on create + appears on detail", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(buildInvoice());
		expect(created.body.archived).toBe(false);
		const detail = await request(app).get(
			`/api/v1/invoices/${created.body.id}`,
		);
		expect(detail.body.archived).toBe(false);
	});

	it("PATCH archives invoice", async () => {
		const created = await request(app)
			.post("/api/v1/invoices")
			.send(buildInvoice());
		const res = await request(app)
			.patch(`/api/v1/invoices/${created.body.id}`)
			.send({ archived: true });
		expect(res.status).toBe(200);
		expect(res.body.archived).toBe(true);
	});

	it("filters invoice list by archived bucket", async () => {
		const a = await request(app)
			.post("/api/v1/invoices")
			.send(buildInvoice({ description: "Active" }));
		const b = await request(app)
			.post("/api/v1/invoices")
			.send(buildInvoice({ description: "Archived" }));
		await request(app)
			.patch(`/api/v1/invoices/${b.body.id}`)
			.send({ archived: true });

		const active = await request(app)
			.get("/api/v1/invoices")
			.query({ archived: "false" });
		expect(active.body.total).toBe(1);
		expect(active.body.data[0].id).toBe(a.body.id);

		const archived = await request(app)
			.get("/api/v1/invoices")
			.query({ archived: "true" });
		expect(archived.body.total).toBe(1);
		expect(archived.body.data[0].id).toBe(b.body.id);
	});

	it("rejects bad archived query value", async () => {
		const res = await request(app)
			.get("/api/v1/invoices")
			.query({ archived: "maybe" });
		expect(res.status).toBe(400);
	});
});

describe("batch - clients", () => {
	beforeEach(() => resetDb());

	const seed = async (n: number) => {
		const ids: string[] = [];
		for (let i = 0; i < n; i++) {
			const res = await request(app)
				.post("/api/v1/clients")
				.send({ name: `Client ${i}` });
			ids.push(res.body.id);
		}
		return ids;
	};

	it("batchArchive flips many at once and reports unknowns in failed", async () => {
		const ids = await seed(3);
		const res = await request(app)
			.post("/api/v1/clients:batchArchive")
			.send({ ids: [...ids, "c_missing"] });
		expect(res.status).toBe(200);
		expect(res.body.updated).toHaveLength(3);
		expect(res.body.failed).toEqual([
			{ id: "c_missing", reason: "not_found" },
		]);

		const archivedList = await request(app)
			.get("/api/v1/clients")
			.query({ archived: "true" });
		expect(archivedList.body.total).toBe(3);
	});

	it("batchUnarchive reverses batchArchive", async () => {
		const ids = await seed(2);
		await request(app).post("/api/v1/clients:batchArchive").send({ ids });
		const res = await request(app)
			.post("/api/v1/clients:batchUnarchive")
			.send({ ids });
		expect(res.body.updated).toHaveLength(2);
		const activeList = await request(app)
			.get("/api/v1/clients")
			.query({ archived: "false" });
		expect(activeList.body.total).toBe(2);
	});

	it("batchDelete removes rows", async () => {
		const ids = await seed(2);
		const res = await request(app)
			.post("/api/v1/clients:batchDelete")
			.send({ ids });
		expect(res.body.updated).toHaveLength(2);
		const remaining = await request(app).get("/api/v1/clients");
		expect(remaining.body.total).toBe(0);
	});

	it("rejects empty ids array", async () => {
		const res = await request(app)
			.post("/api/v1/clients:batchArchive")
			.send({ ids: [] });
		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe("validation_error");
	});

	it("rejects > 100 ids with batch_too_large", async () => {
		const ids = Array.from({ length: 101 }, (_, i) => `c_${i}`);
		const res = await request(app)
			.post("/api/v1/clients:batchArchive")
			.send({ ids });
		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe("batch_too_large");
		expect(res.body.error.details.max).toBe(100);
	});
});

describe("batch - invoices", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	const seedInvoices = async (n: number) => {
		const ids: string[] = [];
		for (let i = 0; i < n; i++) {
			const res = await request(app)
				.post("/api/v1/invoices")
				.send(buildInvoice());
			ids.push(res.body.id);
		}
		return ids;
	};

	it("batchArchive flips invoices", async () => {
		const ids = await seedInvoices(3);
		const res = await request(app)
			.post("/api/v1/invoices:batchArchive")
			.send({ ids });
		expect(res.body.updated).toHaveLength(3);
		const archivedList = await request(app)
			.get("/api/v1/invoices")
			.query({ archived: "true" });
		expect(archivedList.body.total).toBe(3);
	});

	it("batchDelete cascades to items", async () => {
		const ids = await seedInvoices(2);
		const res = await request(app)
			.post("/api/v1/invoices:batchDelete")
			.send({ ids });
		expect(res.body.updated).toHaveLength(2);
		const fetched = await request(app).get(`/api/v1/invoices/${ids[0]}`);
		expect(fetched.status).toBe(404);
	});

	it("reports failed for unknown ids", async () => {
		const ids = await seedInvoices(1);
		const res = await request(app)
			.post("/api/v1/invoices:batchArchive")
			.send({ ids: [...ids, "i_unknown"] });
		expect(res.body.updated).toHaveLength(1);
		expect(res.body.failed).toEqual([
			{ id: "i_unknown", reason: "not_found" },
		]);
	});
});

describe("partial batch success + FK conflicts", () => {
	beforeEach(() => {
		resetDb();
		insertClient();
	});

	const seedInvoices = async (n: number) => {
		const ids: string[] = [];
		for (let i = 0; i < n; i++) {
			const res = await request(app)
				.post("/api/v1/invoices")
				.send(buildInvoice());
			ids.push(res.body.id);
		}
		return ids;
	};

	it("DELETE /clients/:id 409s when invoices reference the client", async () => {
		await seedInvoices(1);
		const res = await request(app).delete("/api/v1/clients/c_test");
		expect(res.status).toBe(409);
		expect(res.body.error.code).toBe("client_in_use");
		expect(res.body.error.hint).toBeDefined();
	});

	it("DELETE /clients/:id succeeds when no invoices reference the client", async () => {
		const created = await request(app)
			.post("/api/v1/clients")
			.send({ name: "Standalone" });
		const res = await request(app).delete(
			`/api/v1/clients/${created.body.id}`,
		);
		expect(res.status).toBe(204);
		const after = await request(app).get(
			`/api/v1/clients/${created.body.id}`,
		);
		expect(after.status).toBe(404);
	});

	it("batchDelete clients reports conflict for in-use clients while deleting others", async () => {
		const standalone = await request(app)
			.post("/api/v1/clients")
			.send({ name: "Standalone" });
		await seedInvoices(1); // c_test now has an invoice
		const res = await request(app)
			.post("/api/v1/clients:batchDelete")
			.send({ ids: ["c_test", standalone.body.id, "c_missing"] });
		expect(res.status).toBe(200);
		expect(res.body.updated).toEqual([standalone.body.id]);
		const reasons = Object.fromEntries(
			res.body.failed.map((f: { id: string; reason: string }) => [
				f.id,
				f.reason,
			]),
		);
		expect(reasons["c_test"]).toBe("conflict");
		expect(reasons["c_missing"]).toBe("not_found");
	});

	it("batchArchive invoices succeeds for valid + reports not_found for missing in same call", async () => {
		const ids = await seedInvoices(2);
		const res = await request(app)
			.post("/api/v1/invoices:batchArchive")
			.send({ ids: [ids[0], "i_missing", ids[1]] });
		expect(res.body.updated.sort()).toEqual([ids[0], ids[1]].sort());
		expect(res.body.failed).toEqual([
			{ id: "i_missing", reason: "not_found" },
		]);
		const archived = await request(app)
			.get("/api/v1/invoices")
			.query({ archived: "true" });
		expect(archived.body.total).toBe(2);
	});

	it("batch endpoints always return 200 even when every id fails", async () => {
		const res = await request(app)
			.post("/api/v1/invoices:batchArchive")
			.send({ ids: ["i_a", "i_b", "i_c"] });
		expect(res.status).toBe(200);
		expect(res.body.updated).toEqual([]);
		expect(res.body.failed).toHaveLength(3);
		expect(
			res.body.failed.every(
				(f: { reason: string }) => f.reason === "not_found",
			),
		).toBe(true);
	});
});
