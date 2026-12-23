import { beforeEach, describe, expect, it } from "vitest";
import { configure, expectError, get, makeInvoice, NOW, pay, post, postLatest, remove, setNow, TODAY } from "./helpers";

beforeEach(() => {
	setNow(NOW);
	configure();
});

describe("payments", () => {
	it("moves an invoice from pending to partial to paid and back", async () => {
		const { id } = await makeInvoice();
		const first = await pay(id, 40.01, "2026-06-10");
		expect(first.status).toBe(201);
		expect(first.body).toMatchObject({ status: "partial", amountPaid: 40.01, amountDue: 59.99, paidOn: null });
		const second = await pay(id, 59.99, "2026-06-05");
		expect(second.body).toMatchObject({ status: "paid", amountDue: 0, paidOn: "2026-06-10" });
		expect(second.body.payments).toHaveLength(2);

		const reopened = await remove(`/invoices/${id}/payments/${second.body.payments[0].id}`);
		expect(reopened.body).toMatchObject({ status: "partial", amountPaid: 40.01, paidOn: null });
		const types = (await get(`/events?invoiceId=${id}`)).body.data.map((e: { type: string }) => e.type);
		expect(types).toEqual(["payment_removed", "invoice_paid", "payment_received", "payment_received", "invoice_marked_sent", "invoice_issued", "invoice_created"]);
	});

	it("calls a late part payment overdue", async () => {
		const { id } = await makeInvoice({ paymentDue: "2026-06-14" });
		expect((await pay(id, 1)).body.status).toBe("overdue");
	});

	it("refuses more than the amount due", async () => {
		const { id } = await makeInvoice();
		const res = await pay(id, 100.01);
		expectError(res, 400, "payment_too_large");
		expect(res.body.error.hint).toContain("$100.00");
		expect((await get(`/invoices/${id}`)).body.payments).toEqual([]);
	});

	it("refuses bad amounts, dates and methods", async () => {
		const { id } = await makeInvoice();
		for (const amount of [0, -5, 1.005]) expectError(await pay(id, amount), 400, "validation_error");
		expectError(await pay(id, 5, "2026-06-31"), 400, "validation_error");
		expectError(await pay(id, 5, "2026-06-16"), 400, "validation_error");
		expect((await pay(id, 5, TODAY)).status).toBe(201);
		expectError(await post(`/invoices/${id}/payments`, { amount: 1, date: TODAY, method: "gold" }), 400, "validation_error");
	});

	it("refuses drafts, void invoices and unknown payments", async () => {
		const draft = await makeInvoice({ markSent: false });
		expectError(await pay(draft.id, 5), 409, "invoice_not_payable");
		const issued = await makeInvoice();
		expectError(await remove(`/invoices/${issued.id}/payments/nope`), 404, "payment_not_found");
		await postLatest(`/invoices/${issued.id}/void`);
		expectError(await pay(issued.id, 5), 409, "invoice_not_payable");
		expectError(await pay("nope", 5), 404, "invoice_not_found");
	});
});
