import { beforeEach, describe, expect, it } from "vitest";
import { configure, expectError, get, makeClient, makeInvoice, NOW, patchLatest, pay, post, postLatest, remove, setNow, TODAY } from "./helpers";

beforeEach(() => {
	setNow(NOW);
	configure();
});

describe("changing", () => {
	it("lets drafts change client, lines and dates", async () => {
		const draft = await makeInvoice({ markSent: false });
		const other = await makeClient({ name: "Other" });
		const res = await patchLatest(`/invoices/${draft.id}`, {
			clientId: other.id,
			items: [{ name: "New", quantity: 2, price: 50.5 }],
			paymentDue: "2026-07-01",
		});
		expect(res.body).toMatchObject({ total: 101, paymentDue: "2026-07-01", client: { name: "Other" } });
		expect(res.body.items).toHaveLength(1);
		expectError(await patchLatest(`/invoices/${draft.id}`, { paymentDue: "2026-05-01" }), 400, "invalid_date_range");
		expectError(await patchLatest(`/invoices/${draft.id}`, { status: "paid" }), 400, "validation_error");
	});

	it("lets issued invoices change until money arrives, with the same client", async () => {
		const { id, client } = await makeInvoice();
		const other = await makeClient({ name: "Other" });
		expect((await patchLatest(`/invoices/${id}`, { discountPercent: 50, clientId: client.id })).body.total).toBe(50);
		expectError(await patchLatest(`/invoices/${id}`, { clientId: other.id }), 409, "client_locked");
		await pay(id, 10);
		expectError(await patchLatest(`/invoices/${id}`, { description: "x" }), 409, "invoice_locked");
		expect((await patchLatest(`/invoices/${id}`, { archived: true })).body.archived).toBe(true);
		await pay(id, 40);
		expectError(await patchLatest(`/invoices/${id}`, { description: "x" }), 409, "invoice_locked");
	});

	it("deletes drafts only", async () => {
		const draft = await makeInvoice({ markSent: false });
		const issued = await makeInvoice();
		expect((await remove(`/invoices/${draft.id}`)).status).toBe(204);
		expectError(await get(`/invoices/${draft.id}`), 404, "invoice_not_found");
		const refused = await remove(`/invoices/${issued.id}`);
		expectError(refused, 409, "invoice_not_deletable");
		expect(refused.body.error.hint).toMatch(/void/i);
	});

	it("voids issued invoices without payments", async () => {
		const { id } = await makeInvoice();
		await pay(id, 10);
		expectError(await postLatest(`/invoices/${id}/void`), 409, "invoice_has_payments");
		const { payments } = (await get(`/invoices/${id}`)).body;
		await remove(`/invoices/${id}/payments/${payments[0].id}`);
		expect((await postLatest(`/invoices/${id}/void`)).body).toMatchObject({ status: "void", amountDue: 0, number: "INV-0001" });
		expectError(await patchLatest(`/invoices/${id}`, { description: "x" }), 409, "invoice_locked");
		const draft = await makeInvoice({ markSent: false });
		expectError(await postLatest(`/invoices/${draft.id}/void`), 409, "invoice_not_voidable");
	});

	it("copies an invoice into a draft dated today", async () => {
		const original = await makeInvoice({ taxRate: 10, notes: "Hi", paymentTerms: 7 });
		const res = await post(`/invoices/${original.id}/duplicate`);
		expect(res.status).toBe(201);
		expect(res.body).toMatchObject({
			status: "draft",
			number: null,
			createdAt: TODAY,
			paymentDue: "2026-06-22",
			total: 110,
			notes: "Hi",
			payments: [],
		});
	});
});
