import type { InvoiceDetail } from "@shared/contract";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sqlite } from "@/db/client";
import { reportUnfinishedSends } from "@/features/invoices";
import { remindersService } from "@/features/reminders";
import { settingsService } from "@/features/settings";
import { configure, EMAIL, expectError, get, makeInvoice, NOW, patch, patchLatest, pay, post, postLatest, setNow, TODAY } from "./helpers";
import { plainText, startSmtp, type FakeSmtp } from "./smtp";

let smtp: FakeSmtp;

beforeEach(async () => {
	setNow(NOW);
	configure();
	smtp = await startSmtp();
});

afterEach(async () => {
	vi.restoreAllMocks();
	await smtp.close();
});

const read = async (id: string): Promise<InvoiceDetail> => (await get(`/invoices/${id}`)).body;
const events = async (id: string): Promise<{ type: string; message: string | null }[]> =>
	(await get(`/events?invoiceId=${id}`)).body.data;
const types = async (id: string) => (await events(id)).map(({ type }) => type);

describe("issued and sent", () => {
	it("are two different things", async () => {
		const { id } = await makeInvoice({ markSent: false });
		const issued = (await postLatest(`/invoices/${id}/issue`)).body;
		expect(issued).toMatchObject({ number: "INV-0001", status: "pending", sentAt: null, emailedAt: null });
		setNow(NOW + 1_000);
		expect((await postLatest(`/invoices/${id}/mark-sent`)).body).toMatchObject({ number: "INV-0001", sentAt: NOW + 1_000, emailedAt: null });
		expect(await types(id)).toEqual(["invoice_marked_sent", "invoice_issued", "invoice_created"]);
	});

	it("marks once, issues a draft first, and refuses a void invoice", async () => {
		const { id } = await makeInvoice({ markSent: false });
		const marked = (await postLatest(`/invoices/${id}/mark-sent`)).body;
		expect(marked).toMatchObject({ number: "INV-0001", sentAt: NOW });
		setNow(NOW + 1_000);
		expect((await postLatest(`/invoices/${id}/mark-sent`)).body).toEqual(marked);
		await postLatest(`/invoices/${id}/void`);
		expectError(await postLatest(`/invoices/${id}/mark-sent`), 409, "invoice_not_sendable");
		expectError(await postLatest("/invoices/nope/mark-sent"), 404, "invoice_not_found");
	});

	it("records a second sending after an edit", async () => {
		const { id } = await makeInvoice();
		setNow(NOW + 1_000);
		await patchLatest(`/invoices/${id}`, { notes: "Fixed" });
		setNow(NOW + 2_000);
		expect((await postLatest(`/invoices/${id}/mark-sent`)).body.sentAt).toBe(NOW);
		await postLatest(`/invoices/${id}/mark-sent`);
		expect((await types(id)).slice(0, 2)).toEqual(["invoice_marked_sent", "invoice_edited"]);
	});

	it("shows the current email next to the one from the issue day", async () => {
		const { id, client } = await makeInvoice();
		await patch(`/clients/${client.id}`, { email: "new@example.com" });
		expect(await read(id)).toMatchObject({ client: { email: "acme@example.com" }, clientEmail: "new@example.com" });
	});

	it("keeps the first moment when it is emailed later", async () => {
		const { id } = await makeInvoice();
		setNow(NOW + 1_000);
		const res = await postLatest(`/invoices/${id}/send`, EMAIL);
		expect(res.body.invoice).toMatchObject({ sentAt: NOW, emailedAt: NOW + 1_000 });
	});

	it("counts issued invoices in the report and for the client, sent or not", async () => {
		const { id, client } = await makeInvoice({ markSent: false });
		await postLatest(`/invoices/${id}/issue`);
		const report = (await get("/reports/summary")).body;
		expect(report).toMatchObject({ outstanding: { amount: 100, count: 1 }, activeClients: 1 });
		expect(report.quarters[0].invoiced).toBe(100);
		expect((await get(`/clients/${client.id}`)).body.stats).toMatchObject({ invoiced: 100, lastInvoiceAt: "2026-06-01" });
	});
});

describe("an old version", () => {
	it("stops an email, a reminder and a payment", async () => {
		const { id, version } = await makeInvoice();
		await patchLatest(`/invoices/${id}`, { description: "New" });
		const before = await read(id);
		for (const path of ["send", "remind"]) expectError(await post(`/invoices/${id}/${path}`, { ...EMAIL, version }), 409, "invoice_changed");
		const payment = { amount: 5, date: TODAY, method: "bank" };
		expectError(await post(`/invoices/${id}/payments`, { ...payment, version }), 409, "invoice_changed");
		expectError(await post(`/invoices/${id}/payments`, payment), 400, "validation_error");
		expectError(await post(`/invoices/${id}/send`, EMAIL), 400, "validation_error");
		for (const path of ["issue", "mark-sent", "void"]) {
			expectError(await post(`/invoices/${id}/${path}`, { version }), 409, "invoice_changed");
			expectError(await post(`/invoices/${id}/${path}`), 400, "validation_error");
		}
		expect(smtp.received).toEqual([]);
		expect(await read(id)).toEqual(before);
	});

	it("claims no number for a draft", async () => {
		const { id, version } = await makeInvoice({ markSent: false });
		await patchLatest(`/invoices/${id}`, { description: "New" });
		expectError(await post(`/invoices/${id}/send`, { ...EMAIL, version }), 409, "invoice_changed");
		expect((await get("/settings")).body.invoicing.nextNumber).toBe(1);
	});
});

describe("a paid invoice", () => {
	it("can be emailed, says nothing is owed and stays paid", async () => {
		const { id } = await makeInvoice();
		await pay(id, 100);
		const { email } = (await get("/settings")).body;
		const res = await postLatest(`/invoices/${id}/send`, { ...EMAIL, subject: email.subject, body: email.body });
		expect(res.body.invoice).toMatchObject({ status: "paid", amountDue: 0, paidOn: TODAY });
		const text = plainText(smtp.received[0]?.data ?? "");
		expect(text).toContain("Total: $100.00\r\nAmount due: $0.00\r\nDue date: 30 Jun 2026");
	});
});

describe("automatic reminders", () => {
	const runOn = async (day: string) => {
		setNow(`${day}T02:00:00Z`);
		await remindersService.run();
		return smtp.received.length;
	};
	beforeEach(() => configure({ email: { autoReminders: true, attachPdf: false } }));

	it("skip an invoice that was never sent", async () => {
		const { id } = await makeInvoice({ markSent: false, paymentDue: "2026-06-02" });
		await postLatest(`/invoices/${id}/issue`);
		expect(await runOn("2026-06-30")).toBe(0);
		await postLatest(`/invoices/${id}/mark-sent`);
		expect(await runOn("2026-07-02")).toBe(0);
		expect(await runOn("2026-07-03")).toBe(1);
	});

	it("count from the day an overdue invoice was sent, or sent again", async () => {
		const { id } = await makeInvoice({ paymentDue: "2026-06-02" });
		expect(await runOn(TODAY)).toBe(0);
		expect(await runOn("2026-06-17")).toBe(0);
		await postLatest(`/invoices/${id}/send`, EMAIL);
		expect(await runOn("2026-06-18")).toBe(1);
		expect(await runOn("2026-06-20")).toBe(2);
	});

	it("follow a change made while an earlier one was on its way", async () => {
		setNow("2026-06-01T02:00:00Z");
		await makeInvoice({ paymentDue: "2026-06-02" });
		const second = await makeInvoice({ paymentDue: "2026-06-03" });
		smtp.onMessage(async () => {
			await patchLatest(`/invoices/${second.id}`, { archived: true });
		});
		expect(await runOn(TODAY)).toBe(1);
	});
});

describe("a send that never finished", () => {
	it("is noted once at the next start", async () => {
		const { id } = await makeInvoice({ markSent: false });
		settingsService.claimNumber(2, "INV-0002", id);
		settingsService.claimNumber(3, "INV-0003", "gone");
		reportUnfinishedSends();
		reportUnfinishedSends();
		const failed = (await events(id)).filter(({ type }) => type === "email_failed");
		expect(failed.map(({ message }) => message)).toEqual(["INV-0002 may have been emailed before the app stopped. Check before you send again."]);
		expect((await get("/settings")).body.invoicing.nextNumber).toBe(4);
		expect((await get("/events")).body.total).toBe(2);
	});

	it("is not noted after an email that worked, failed or may have arrived", async () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		const waiting = () => settingsService.unfinishedSends();
		const good = await makeInvoice({ markSent: false });
		let during: unknown;
		smtp.onMessage(() => {
			during ??= waiting();
		});
		await postLatest(`/invoices/${good.id}/send`, EMAIL);
		expect(during).toEqual([{ number: "INV-0001", invoiceId: good.id }]);
		expect(waiting()).toEqual([]);
		const { id } = await makeInvoice({ markSent: false });
		smtp.refuse("DATA");
		expectError(await postLatest(`/invoices/${id}/send`, EMAIL), 502, "email_failed");
		expect(waiting()).toEqual([]);
		smtp.refuse(null);
		smtp.hangUpAfterMessage();
		expectError(await postLatest(`/invoices/${id}/send`, EMAIL), 502, "email_failed");
		expect(waiting()).toEqual([]);
		expect(sqlite.prepare("select value from settings where key = 'claimed_numbers'").get()).toEqual({ value: '["INV-0002"]' });
	});
});
