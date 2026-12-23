import { beforeEach, describe, expect, it } from "vitest";
import { configure, expectError, get, makeClient, makeInvoice, NOW, patch, patchLatest, pay, post, postLatest, remove, setNow } from "./helpers";

beforeEach(() => {
	setNow(NOW);
	configure();
});

const found = async (query: string) =>
	(await get(`/invoices?${query}`)).body.data.map((i: { description: string }) => i.description);

describe("invoice list", () => {
	beforeEach(async () => {
		const acme = await makeClient();
		const other = await makeClient({ name: "100% Pure", email: "pure@example.com" });
		await makeInvoice({ description: "late", createdAt: "2026-05-01", paymentDue: "2026-05-15" }, acme.id);
		await makeInvoice({ description: "open_one", createdAt: "2026-06-02", items: [{ name: "A", quantity: 1, price: 5 }] }, other.id);
		await makeInvoice({ description: "draft", markSent: false, createdAt: "2026-06-03" }, acme.id);
		const part = await makeInvoice({ description: "part", createdAt: "2026-06-04", items: [{ name: "A", quantity: 1, price: 900 }] }, acme.id);
		await pay(part.id, 1);
	});

	it("filters by derived status, more than one at a time", async () => {
		expect(await found("status=overdue")).toEqual(["late"]);
		expect(await found("status=overdue&status=partial")).toEqual(["part", "late"]);
		expect(await found("status=pending")).toEqual(["open_one"]);
		expectError(await get("/invoices?status=nope"), 400, "validation_error");
	});

	it("sorts and pages", async () => {
		expect(await found("")).toEqual(["part", "draft", "open_one", "late"]);
		expect(await found("sort=oldest")).toEqual(["late", "open_one", "draft", "part"]);
		expect(await found("sort=amount-desc&limit=1")).toEqual(["part"]);
		expect(await found("sort=amount-asc&limit=1")).toEqual(["open_one"]);
		expect(await found("sort=due&limit=1")).toEqual(["late"]);
		expect((await get("/invoices?limit=2&offset=3")).body).toMatchObject({ total: 4, limit: 2, offset: 3 });
		expectError(await get("/invoices?limit=1001"), 400, "validation_error");
	});

	it("searches number, description, client name and email", async () => {
		expect(await found("q=inv-0001")).toEqual(["late"]);
		expect(await found("q=dra")).toEqual(["draft"]);
		expect(await found("q=acme%40example")).toHaveLength(3);
		expect(await found("q=pure")).toEqual(["open_one"]);
	});

	it("treats % and _ as plain characters", async () => {
		expect(await found("q=%25")).toEqual(["open_one"]);
		expect(await found("q=_")).toEqual(["open_one"]);
		expect((await get("/clients?q=%25")).body.total).toBe(1);
	});

	it("filters by dates, client and archive", async () => {
		expect(await found("from=2026-06-02&to=2026-06-03")).toEqual(["draft", "open_one"]);
		const { data } = (await get("/invoices?q=late")).body;
		expect(await found(`clientId=${data[0].client.id}`)).toHaveLength(3);
		await patchLatest(`/invoices/${data[0].id}`, { archived: true });
		expect(await found("archived=true")).toEqual(["late"]);
		expect(await found("archived=false")).toHaveLength(3);
		expect(await found("archived=all")).toHaveLength(4);
		expectError(await get("/invoices?from=2026-02-30"), 400, "validation_error");
	});
});

describe("clients", () => {
	it("saves, changes and clears details", async () => {
		const client = await makeClient({ phone: "1", taxId: "ABN 1", notes: "n", address: { street: "1 St", city: "Sydney" } });
		expect(client).toMatchObject({ phone: "1", taxId: "ABN 1", address: { street: "1 St", country: null } });
		const res = await patch(`/clients/${client.id}`, { phone: "", address: { city: "Perth" } });
		expect(res.body).toMatchObject({ phone: null, notes: "n", address: { street: "1 St", city: "Perth" } });
		expectError(await post("/clients", { name: "B", email: "nope" }), 400, "validation_error");
		expectError(await get("/clients/nope"), 404, "client_not_found");
	});

	it("adds up issued invoices only", async () => {
		const client = await makeClient();
		const first = await makeInvoice({ createdAt: "2026-05-01" }, client.id);
		await makeInvoice({}, client.id);
		await makeInvoice({ markSent: false, createdAt: "2026-06-09" }, client.id);
		const voided = await makeInvoice({}, client.id);
		await postLatest(`/invoices/${voided.id}/void`);
		await pay(first.id, 30.5);
		expect((await get(`/clients/${client.id}`)).body.stats).toEqual({
			invoiceCount: 4,
			invoiced: 200,
			collected: 30.5,
			outstanding: 169.5,
			lastInvoiceAt: "2026-06-01",
		});
	});

	it("can't delete a client with invoices", async () => {
		const used = await makeInvoice({ markSent: false });
		const free = await makeClient({ name: "Free" });
		expectError(await remove(`/clients/${used.client.id}`), 409, "client_in_use");
		const res = await post("/clients:batchDelete", { ids: [used.client.id, free.id, "nope"] });
		expect(res.body).toEqual({
			updated: [free.id],
			failed: [
				{ id: used.client.id, reason: "conflict" },
				{ id: "nope", reason: "not_found" },
			],
		});
	});
});

describe("batches", () => {
	it("archives, restores and deletes invoices one by one", async () => {
		const issued = await makeInvoice();
		const draft = await makeInvoice({ markSent: false });
		const ids = [issued.id, draft.id, draft.id];
		expect((await post("/invoices:batchArchive", { ids })).body.updated).toEqual([issued.id, draft.id]);
		expect((await get("/invoices?archived=true")).body.total).toBe(2);
		await post("/invoices:batchUnarchive", { ids });
		expect((await get("/invoices?archived=true")).body.total).toBe(0);
		expect((await post("/invoices:batchDelete", { ids: [issued.id, draft.id] })).body).toEqual({
			updated: [draft.id],
			failed: [{ id: issued.id, reason: "conflict" }],
		});
	});

	it("limits the size", async () => {
		const ids = Array.from({ length: 101 }, (_, i) => `i${i}`);
		expectError(await post("/invoices:batchDelete", { ids }), 400, "batch_too_large");
		expectError(await post("/clients:batchArchive", { ids: [] }), 400, "validation_error");
	});
});

describe("events", () => {
	it("keeps the number and client name after the records go", async () => {
		const draft = await makeInvoice({ markSent: false });
		await remove(`/invoices/${draft.id}`);
		await remove(`/clients/${draft.client.id}`);
		const { data, total } = (await get(`/events?invoiceId=${draft.id}`)).body;
		expect(total).toBe(1);
		expect(data[0]).toMatchObject({ type: "invoice_created", clientName: "Acme", amount: 100 });
		const issued = await makeInvoice();
		const numbers = (await get(`/events?clientId=${issued.client.id}`)).body.data.map(
			(e: { invoiceNumber: string }) => e.invoiceNumber,
		);
		expect(numbers).toEqual(["INV-0001", "INV-0001", "INV-0001"]);
		expectError(await get("/events?limit=101"), 400, "validation_error");
		expectError(await post("/events", { type: "invoice_paid" }), 404, "not_found");
	});
});
