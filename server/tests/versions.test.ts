import type { InvoiceDetail } from "@shared/contract";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { recurringService } from "@/features/recurring";
import { configure, EMAIL, expectError, get, makeClient, makeInvoice, NOW, patch, pay, post, postLatest, remove, setNow } from "./helpers";
import { startSmtp, type FakeSmtp } from "./smtp";

let smtp: FakeSmtp;

beforeEach(async () => {
	setNow(NOW);
	configure();
	smtp = await startSmtp();
});

afterEach(() => smtp.close());

const read = async (id: string): Promise<InvoiceDetail> => (await get(`/invoices/${id}`)).body;

describe("the version of an invoice", () => {
	it("rises with every change", async () => {
		const { id, version, client } = await makeInvoice({ markSent: false });
		expect(version).toBe(1);
		let last = version;
		const rises = async (change: () => PromiseLike<{ status: number }>) => {
			expect((await change()).status).toBeLessThan(300);
			const now = (await read(id)).version;
			expect(now).toBeGreaterThan(last);
			last = now;
		};
		const other = await makeClient({ name: "Other" });
		await rises(() => patch(`/invoices/${id}`, { version: last, description: "New" }));
		await rises(() => patch(`/invoices/${id}`, { version: last, clientId: other.id }));
		await rises(() => patch(`/clients/${other.id}`, { name: "Renamed" }));
		await rises(() => patch(`/invoices/${id}`, { version: last, clientId: client.id }));
		await rises(() => postLatest(`/invoices/${id}/issue`));
		await rises(() => postLatest(`/invoices/${id}/send`, EMAIL));
		await rises(() => postLatest(`/invoices/${id}/remind`, EMAIL));
		await rises(() => patch(`/invoices/${id}`, { version: last, archived: true }));
		await rises(() => post("/invoices:batchUnarchive", { ids: [id] }));
		await rises(() => pay(id, 10));
		const [payment] = (await read(id)).payments;
		await rises(() => remove(`/invoices/${id}/payments/${payment?.id}`));
		await rises(() => postLatest(`/invoices/${id}/void`));
	});

	it("stays the same when nothing about it changes", async () => {
		const { id, version, client } = await makeInvoice({ markSent: false });
		await patch(`/clients/${client.id}`, { notes: "Only for me" });
		await patch(`/invoices/${id}`, { version });
		await post("/invoices:batchUnarchive", { ids: [id] });
		expect((await read(id)).version).toBe(version);
	});

	it("refuses an old one and changes nothing", async () => {
		const { id, version } = await makeInvoice();
		expect((await patch(`/invoices/${id}`, { version, description: "First" })).status).toBe(200);
		const before = await read(id);
		const late = await patch(`/invoices/${id}`, { version, description: "Second", archived: true });
		expectError(late, 409, "invoice_changed");
		expect(late.body.error.hint).toMatch(/reload/i);
		expect(await read(id)).toEqual(before);
		expectError(await patch(`/invoices/${id}`, { description: "No version" }), 400, "validation_error");
	});

	it("lets one of two changes at the same moment win", async () => {
		const { id, version } = await makeInvoice();
		const results = await Promise.all(["A", "B"].map((description) => patch(`/invoices/${id}`, { version, description })));
		expect(results.map((res) => res.status).sort()).toEqual([200, 409]);
	});
});

describe("the version of a repeat invoice", () => {
	const repeat = async () => {
		const { id } = await makeClient();
		const items = [{ name: "Hours", quantity: 1, price: 10 }];
		return (await post("/recurring", { clientId: id, description: "Support", frequency: "monthly", nextDate: "2026-06-20", paymentTerms: 14, taxRate: 0, discountPercent: 0, items })).body;
	};
	const dates = async () => (await get("/invoices?sort=oldest")).body.data.map((i: { createdAt: string }) => i.createdAt);

	it("rises when the job makes a draft, so an old form can't make it twice", async () => {
		const { id, version } = await repeat();
		setNow("2026-06-20T02:00:00Z");
		recurringService.run();
		const stale = await patch(`/recurring/${id}`, { version, nextDate: "2026-06-20", description: "New" });
		expectError(stale, 409, "recurring_changed");
		expect(await dates()).toEqual(["2026-06-20"]);
		const [now] = (await get("/recurring")).body;
		expect(now).toMatchObject({ version: version + 1, nextDate: "2026-07-20" });
		expect((await patch(`/recurring/${id}`, { version: now.version, active: false })).body.version).toBeGreaterThan(now.version);
		expectError(await patch(`/recurring/${id}`, { active: true }), 400, "validation_error");
	});

	it("never has two drafts for one date, even when the date is set back", async () => {
		const { id } = await repeat();
		setNow("2026-06-20T02:00:00Z");
		recurringService.run();
		const [{ version, lastInvoiceId }] = (await get("/recurring")).body;
		const res = await patch(`/recurring/${id}`, { version, nextDate: "2026-06-20" });
		expect(res.body).toMatchObject({ nextDate: "2026-07-20", lastInvoiceId });
		expect(await dates()).toEqual(["2026-06-20"]);
		const { sqlite } = await import("@/db/client");
		expect(() =>
			sqlite.exec("insert into invoices (id, client_id, description, status, payment_terms, created_at, payment_due, subtotal, total, recurring_id, recurring_date) select 'copy', client_id, description, status, payment_terms, created_at, payment_due, subtotal, total, recurring_id, recurring_date from invoices"),
		).toThrow(/UNIQUE/);
	});
});
