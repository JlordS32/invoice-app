import { beforeEach, describe, expect, it } from "vitest";
import { configure, expectError, get, invoiceInput, makeClient, makeInvoice, NOW, patchLatest, pay, post, postLatest, setNow, TODAY } from "./helpers";

beforeEach(() => {
	setNow(NOW);
	configure();
});

const work = { name: "Work", quantity: 1, price: 1000 };
const deposit = (price: number) => ({ name: "Less deposit already paid", quantity: 1, price });

describe("lines below zero", () => {
	it("come off before the tax", async () => {
		const invoice = await makeInvoice({ taxRate: 10, items: [work, deposit(-250.5)] });
		expect(invoice).toMatchObject({ subtotal: 1000, deductions: 250.5, taxAmount: 74.95, total: 824.45, status: "pending" });
		expect(invoice.items[1]).toMatchObject({ price: -250.5, total: -250.5 });
		expect((await post(`/invoices/${invoice.id}/duplicate`)).body.total).toBe(824.45);
	});

	it("can bring the total to zero but not below", async () => {
		expect(await makeInvoice({ items: [work, deposit(-1000)] })).toMatchObject({ total: 0, status: "paid" });
		const { id } = await makeClient();
		const res = await post("/invoices", invoiceInput(id, { items: [work, deposit(-1000.01)] }));
		expectError(res, 400, "invoice_below_zero");
		expect(res.body.error.details).toEqual({ field: "items" });
		const whole = await post("/invoices", invoiceInput(id, { discountPercent: 100, items: [deposit(-1)] }));
		expectError(whole, 400, "invoice_below_zero");
		const big = { name: "Big", quantity: 100_000, price: 10_000_000 };
		expectError(await post("/invoices", invoiceInput(id, { items: [big, { ...big, price: -10_000_000 }] })), 400, "invoice_too_large");
	});

	it("work in repeat invoices and exports", async () => {
		const { id } = await makeClient();
		const repeat = { clientId: id, description: "Support", frequency: "monthly", nextDate: TODAY, paymentTerms: 14, taxRate: 0, discountPercent: 0, items: [work, deposit(-400)] };
		expect((await post("/recurring", repeat)).body).toMatchObject({ total: 600, items: [work, deposit(-400)] });
		expect((await get("/export/invoices.csv")).text).toContain(",600,");
		expectError(await post("/recurring", { ...repeat, items: [deposit(-1)] }), 400, "invoice_below_zero");
	});
});

describe("a locked invoice", () => {
	const hintOf = async (id: string): Promise<string> => {
		const res = await patchLatest(`/invoices/${id}`, { description: "x" });
		expectError(res, 409, "invoice_locked");
		return res.body.error.hint;
	};

	it("explains the way out that fits", async () => {
		const free = await makeInvoice({ discountPercent: 100 });
		expect(await hintOf(free.id)).toMatch(/total is zero/);
		expect(await hintOf(free.id)).not.toMatch(/payment/);
		const part = await makeInvoice();
		await pay(part.id, 10);
		expect(await hintOf(part.id)).toMatch(/remove the payment, change the invoice, then record the payment again.*duplicate/i);
		const voided = await makeInvoice();
		await postLatest(`/invoices/${voided.id}/void`);
		expect(await hintOf(voided.id)).toMatch(/void/);
	});
});

describe("payment terms", () => {
	it("move the due date when only the terms change", async () => {
		const { id } = await makeInvoice();
		expect((await patchLatest(`/invoices/${id}`, { paymentTerms: 7 })).body).toMatchObject({ paymentTerms: 7, paymentDue: "2026-06-08" });
		const both = await patchLatest(`/invoices/${id}`, { paymentTerms: 14, createdAt: "2026-06-10" });
		expect(both.body.paymentDue).toBe("2026-06-24");
		const own = await patchLatest(`/invoices/${id}`, { paymentTerms: 14, paymentDue: "2026-07-01" });
		expect(own.body.paymentDue).toBe("2026-07-01");
	});

	it("move the due date along when only the issue date changes", async () => {
		const { id } = await makeInvoice();
		const moved = await patchLatest(`/invoices/${id}`, { createdAt: "2026-07-10" });
		expect(moved.body).toMatchObject({ createdAt: "2026-07-10", paymentTerms: 29, paymentDue: "2026-08-08" });
		await patchLatest(`/invoices/${id}`, { paymentDue: "2026-09-01" });
		expect((await patchLatest(`/invoices/${id}`, { createdAt: "2026-07-10" })).body.paymentDue).toBe("2026-09-01");
	});
});

describe("search and strict input", () => {
	it("ignores case in accented letters", async () => {
		const { id } = await makeClient({ name: "José Müller" });
		await makeInvoice({ description: "Ärger" }, id);
		for (const q of ["JOSÉ", "josé", "MÜLL", "ärg", "JOSE\u0301"])
			expect((await get(`/invoices?q=${encodeURIComponent(q)}`)).body.total).toBe(1);
		expect((await get(`/clients?q=${encodeURIComponent("JOSÉ")}`)).body.total).toBe(1);
	});

	it("refuses unknown fields when adding", async () => {
		const { id } = await makeInvoice();
		const bodies: [string, object][] = [
			["/clients", { name: "A", colour: "red" }],
			["/clients", { name: "A", address: { planet: "Mars" } }],
			[`/invoices/${id}/payments`, { amount: 1, date: TODAY, method: "bank", version: 1, tip: 1 }],
			["/recurring", { clientId: "c", description: "a", frequency: "monthly", nextDate: TODAY, paymentTerms: 1, taxRate: 0, discountPercent: 0, items: [work], id: "x" }],
		];
		for (const [path, body] of bodies) {
			const res = await post(path, body);
			expectError(res, 400, "validation_error");
			expect(res.body.error.details.issues[0].code).toBe("unrecognized_keys");
		}
	});
});
