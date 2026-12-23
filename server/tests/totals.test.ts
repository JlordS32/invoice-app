import { beforeEach, describe, expect, it } from "vitest";
import { sqlite } from "@/db/client";
import { configure, expectError, get, invoiceInput, makeClient, makeInvoice, NOW, patchLatest, post, postLatest, setNow } from "./helpers";

beforeEach(() => {
	setNow(NOW);
	configure();
});

const work = { name: "Work", quantity: 1, price: 1000 };
const deposit = (price: number) => ({ name: "Less deposit already paid", quantity: 1, price });

describe("a discount with a deposit", () => {
	it("leaves the deposit whole, also in repeats and copies", async () => {
		const items = [work, deposit(-200)];
		const totals = { subtotal: 1000, discountAmount: 100, deductions: 200, taxAmount: 70, total: 770 };
		const invoice = await makeInvoice({ discountPercent: 10, taxRate: 10, items });
		expect(invoice).toMatchObject(totals);
		expect((await post(`/invoices/${invoice.id}/duplicate`)).body).toMatchObject(totals);
		const repeat = { clientId: invoice.client.id, description: "Support", frequency: "monthly", nextDate: "2026-06-15", paymentTerms: 14, taxRate: 10, discountPercent: 10, items };
		const made = (await post("/recurring", repeat)).body;
		expect(made.total).toBe(770);
		expect((await get(`/invoices/${made.lastInvoiceId}`)).body).toMatchObject(totals);
		sqlite.exec("update recurring set total = 1");
		expect((await get("/recurring")).body[0].total).toBe(770);
	});

	it("can't take the total below zero", async () => {
		const { id } = await makeClient();
		const input = invoiceInput(id, { discountPercent: 50, items: [work, deposit(-500.01)] });
		expectError(await post("/invoices", input), 400, "invoice_below_zero");
		expect((await makeInvoice({ discountPercent: 50, items: [work, deposit(-500)] })).total).toBe(0);
	});
});

describe("saved totals", () => {
	it("stay until the lines, the discount or the tax change", async () => {
		const { id, items } = await makeInvoice({ markSent: false, discountPercent: 10, taxRate: 10, items: [work, deposit(-200)] });
		sqlite.prepare("update invoices set discount_amount = 8000, tax_amount = 7200, total = 79200 where id = ?").run(id);
		const same = items.map(({ name, quantity, price }) => ({ name, quantity, price }));
		const kept = await patchLatest(`/invoices/${id}`, { description: "New", notes: "Hi", items: same, discountPercent: 10, taxRate: 10 });
		expect(kept.body).toMatchObject({ description: "New", discountAmount: 80, total: 792 });
		expect(kept.body.items).toEqual(items);
		expect((await postLatest(`/invoices/${id}/issue`)).body.total).toBe(792);
		expect((await patchLatest(`/invoices/${id}`, { taxRate: 0 })).body).toMatchObject({ discountAmount: 100, total: 700 });
	});
});

describe("searching by amount", () => {
	const found = async (q: string) => (await get(`/invoices?q=${encodeURIComponent(q)}`)).body.total;

	it("matches the start of the total, like the web app", async () => {
		await makeInvoice({ description: "a", items: [{ name: "A", quantity: 1, price: 1234.5 }] });
		await makeInvoice({ description: "b", items: [{ name: "A", quantity: 1, price: 0.05 }] });
		for (const q of ["1234.50", "1234.5", "1,234", "$1,234.50", " $ 12 ", "1234."]) expect([q, await found(q)]).toEqual([q, 1]);
		for (const q of ["234", "1234.51", "1234.500", "1.2.3", "$", ".05", "-1234", "34.5"]) expect([q, await found(q)]).toEqual([q, 0]);
		expect(await found("0.0")).toBe(1);
		const csv = (await get("/export/invoices.csv?q=1%2C234.5")).text.trim().split("\r\n");
		expect(csv).toHaveLength(2);
	});
});
