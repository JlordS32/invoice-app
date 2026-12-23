import { beforeEach, describe, expect, it } from "vitest";
import { configure, expectError, get, invoiceInput, makeClient, makeInvoice, NOW, patch, post, postLatest, setNow, TODAY } from "./helpers";

beforeEach(() => {
	setNow(NOW);
	configure();
});

describe("creating", () => {
	it("works out lines, discount and tax in cents", async () => {
		const invoice = await makeInvoice({
			taxRate: 10,
			discountPercent: 12.5,
			items: [
				{ name: "Hours", quantity: 1.005, price: 1 },
				{ name: "Parts", quantity: 3, price: 33.33 },
			],
		});
		expect(invoice.items.map((i) => i.total)).toEqual([1.01, 99.99]);
		expect(invoice).toMatchObject({
			subtotal: 101,
			discountAmount: 12.63,
			taxAmount: 8.84,
			total: 97.21,
			amountPaid: 0,
			amountDue: 97.21,
		});
	});

	it("saves a draft without a number, and a new client with it", async () => {
		const { clientId: _, ...input } = invoiceInput("x");
		const res = await post("/invoices", { ...input, client: { name: "New Co" } });
		expect(res.status).toBe(201);
		expect(res.body).toMatchObject({ number: null, status: "draft", sentAt: null, client: { name: "New Co" } });
		expect((await get("/clients")).body.total).toBe(1);
	});

	it("leaves no client behind when the invoice is refused", async () => {
		const { clientId: _, ...input } = invoiceInput("x");
		const items = Array.from({ length: 2 }, () => ({ name: "Big", quantity: 100_000, price: 10_000_000 }));
		expectError(await post("/invoices", { ...input, items, client: { name: "New Co" } }), 400, "invoice_too_large");
		expect((await get("/clients")).body.total).toBe(0);
	});

	it("uses the settings for tax and notes when they are left out", async () => {
		expect((await makeInvoice()).taxRate).toBe(0);
		configure({ invoicing: { taxRegistered: true, taxRate: 15, notes: "Thanks" } });
		expect(await makeInvoice()).toMatchObject({ taxRate: 15, taxAmount: 15, notes: "Thanks" });
		expect(await makeInvoice({ taxRate: 0, notes: null })).toMatchObject({ taxRate: 0, notes: null });
	});

	it.each([
		["price", { items: [{ name: "A", quantity: 1, price: 1.005 }] }, "items.0.price"],
		["quantity", { items: [{ name: "A", quantity: 1.0005, price: 1 }] }, "items.0.quantity"],
		["zero quantity", { items: [{ name: "A", quantity: 0, price: 1 }] }, "items.0.quantity"],
		["unknown field", { status: "paid" } as object, "(root)"],
		["unknown line field", { items: [{ name: "A", quantity: 1, price: 1, total: 9 }] } as object, "items.0"],
		["no lines", { items: [] }, "items"],
		["impossible date", { createdAt: "2026-02-30" }, "createdAt"],
		["due before issue", { paymentDue: "2026-05-01" }, "paymentDue"],
		["discount", { discountPercent: 101 }, "discountPercent"],
		["blank description", { description: "  " }, "description"],
	])("rejects a bad %s", async (_name, overrides, path) => {
		const { id } = await makeClient();
		const res = await post("/invoices", invoiceInput(id, overrides));
		expectError(res, 400, "validation_error");
		expect(res.body.error.details.issues[0].path).toBe(path);
	});

	it("needs exactly one client", async () => {
		const { id } = await makeClient();
		const { clientId: _, ...input } = invoiceInput(id);
		expectError(await post("/invoices", input), 400, "validation_error");
		expectError(await post("/invoices", { ...input, clientId: id, client: { name: "B" } }), 400, "validation_error");
		expectError(await post("/invoices", { ...input, clientId: "nobody" }), 400, "invalid_client");
	});
});

describe("issuing", () => {
	it("needs a business name", async () => {
		configure({ business: { displayName: "" } });
		const { id } = await makeClient();
		expectError(await post("/invoices", invoiceInput(id, { markSent: true })), 409, "setup_incomplete");
		expect((await get("/invoices")).body.total).toBe(0);
	});

	it("gives numbers in order and only once", async () => {
		const first = await makeInvoice();
		const draft = await makeInvoice({ markSent: false }, first.client.id);
		const issued = (await postLatest(`/invoices/${draft.id}/issue`)).body;
		expect([first.number, issued.number]).toEqual(["INV-0001", "INV-0002"]);
		expect(issued.sentAt).toBeNull();
		expectError(await postLatest(`/invoices/${draft.id}/issue`), 409, "invoice_not_draft");

		configure({ invoicing: { nextNumber: 1 } });
		expect((await get("/settings")).body.invoicing.nextNumber).toBe(3);
		expect((await makeInvoice()).number).toBe("INV-0003");
	});

	it("skips a number that is already used under the same prefix", async () => {
		configure({ invoicing: { nextNumber: 5 } });
		await makeInvoice();
		configure({ invoicing: { nextNumber: 4 } });
		expect((await makeInvoice()).number).toBe("INV-0004");
		expect((await makeInvoice()).number).toBe("INV-0006");
	});

	it("keeps a copy of the client and sender, while drafts follow the changes", async () => {
		const client = await makeClient();
		const issued = await makeInvoice({}, client.id);
		const draft = await makeInvoice({ markSent: false }, client.id);
		await patch(`/clients/${client.id}`, { name: "Renamed" });
		configure({ business: { displayName: "New Studio" }, invoicing: { taxLabel: "VAT" } });
		expect((await get(`/invoices/${issued.id}`)).body).toMatchObject({
			client: { id: client.id, name: "Acme" },
			sender: { name: "Test Studio" },
			taxLabel: "GST",
		});
		expect((await get(`/invoices/${draft.id}`)).body).toMatchObject({
			client: { name: "Renamed" },
			sender: { name: "New Studio" },
			taxLabel: "VAT",
		});
	});

	it("treats a zero total as paid", async () => {
		const invoice = await makeInvoice({ discountPercent: 100 });
		expect(invoice).toMatchObject({ status: "paid", total: 0, paidOn: TODAY });
	});
});
