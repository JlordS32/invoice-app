import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sqlite } from "@/db/client";
import { finishSending } from "@/features/invoices";
import { remindersService } from "@/features/reminders";
import { configure, EMAIL, expectError, get, makeInvoice, NOW, patch, post, postLatest, setNow } from "./helpers";
import { startSmtp, type FakeSmtp } from "./smtp";

let smtp: FakeSmtp;

beforeEach(async () => {
	setNow(NOW);
	configure({ business: { email: "me@example.com" }, email: { bccSelf: true } });
	smtp = await startSmtp();
	vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(async () => {
	vi.restoreAllMocks();
	await smtp.close();
});

const events = async (id: string): Promise<[string, string | null][]> =>
	(await get(`/events?invoiceId=${id}`)).body.data.map((e: { type: string; message: string | null }) => [e.type, e.message]);
const nextNumber = async () => (await get("/settings")).body.invoicing.nextNumber;
const recipients = () => smtp.received.map((mail) => mail.to);

describe("refused addresses", () => {
	it("fails when the client is refused, and sends nothing to anyone", async () => {
		const draft = await makeInvoice({ markSent: false });
		smtp.refuseAddresses("acme@example.com");
		expectError(await postLatest(`/invoices/${draft.id}/send`, { ...EMAIL, cc: "boss@example.com" }), 502, "email_failed");
		expect(smtp.received).toEqual([]);
		expect((await get(`/invoices/${draft.id}`)).body).toEqual(draft);
		expect(await nextNumber()).toBe(1);
	});

	it("keeps the sent invoice and names the copy that was refused", async () => {
		const draft = await makeInvoice({ markSent: false });
		smtp.refuseAddresses("boss@example.com");
		const res = await postLatest(`/invoices/${draft.id}/send`, { ...EMAIL, cc: "boss@example.com" });
		expect(res.body.invoice).toMatchObject({ status: "pending", number: "INV-0001", emailedAt: NOW });
		expect(res.body.refused).toEqual(["boss@example.com"]);
		expect(recipients()).toEqual([["acme@example.com"], ["me@example.com"]]);
		const [failed, emailed] = await events(draft.id);
		expect(failed).toEqual(["email_failed", expect.stringContaining("Not delivered to boss@example.com.")]);
		expect(emailed).toEqual(["invoice_emailed", "acme@example.com"]);
	});

	it("lists only the clients that took it", async () => {
		const { id } = await makeInvoice();
		smtp.refuseAddresses("two@example.com");
		await postLatest(`/invoices/${id}/send`, { ...EMAIL, to: "acme@example.com, Two@example.com, two@example.com" });
		const recorded = await events(id);
		expect(recorded).toContainEqual(["email_failed", expect.stringContaining("two@example.com")]);
		expect(recorded.find(([type]) => type === "invoice_emailed")?.[1]).toContain("acme@example.com");
		expect(recorded.find(([type]) => type === "invoice_emailed")?.[1]).not.toContain("two@example.com");
	});

	it("does not count an automatic reminder the client never got", async () => {
		configure({ email: { bccSelf: true, autoReminders: true, attachPdf: false } });
		setNow("2026-06-01T02:00:00Z");
		const { id } = await makeInvoice({ paymentDue: "2026-06-05" });
		setNow(NOW);
		smtp.refuseAddresses("acme@example.com");
		await remindersService.run();
		expect((await get(`/invoices/${id}`)).body.lastReminderAt).toBeNull();
		smtp.refuseAddresses();
		setNow(NOW + 86_400_000);
		await remindersService.run();
		expect(recipients()).toEqual([["acme@example.com"], ["me@example.com"]]);
	});
});

describe("numbers and the mail server", () => {
	it("saves the number before the email leaves", async () => {
		const draft = await makeInvoice({ markSent: false });
		let during = 0;
		smtp.onMessage(async () => {
			during ||= await nextNumber();
		});
		await postLatest(`/invoices/${draft.id}/send`, EMAIL);
		expect(during).toBe(2);
		expect(sqlite.pragma("synchronous", { simple: true })).toBe(2);
	});

	it("never uses a number again that may have arrived", async () => {
		const draft = await makeInvoice({ markSent: false });
		smtp.hangUpAfterMessage();
		const res = await postLatest(`/invoices/${draft.id}/send`, EMAIL);
		expectError(res, 502, "email_failed");
		expect(res.body.error.hint).toMatch(/may still have arrived/);
		expect(smtp.received[0]?.data).toContain("INV-0001");
		expect((await get(`/invoices/${draft.id}`)).body.number).toBeNull();
		await patch("/settings", { invoicing: { nextNumber: 1 } });
		expect(await nextNumber()).toBe(2);
		expect((await post(`/invoices/${draft.id}/issue`)).body.number).toBe("INV-0002");
	});

	it("does not repeat a reminder that may have arrived", async () => {
		configure({ email: { autoReminders: true, attachPdf: false } });
		setNow("2026-06-01T02:00:00Z");
		await makeInvoice({ paymentDue: "2026-06-11" });
		setNow(NOW);
		smtp.hangUpAfterMessage();
		await remindersService.run();
		setNow(NOW + 86_400_000);
		await remindersService.run();
		expect(smtp.received).toHaveLength(1);
	});

	it("skips the number when another invoice took the next one meanwhile", async () => {
		const draft = await makeInvoice({ markSent: false });
		smtp.onMessage(async () => {
			await makeInvoice();
		});
		smtp.refuse("DATA");
		expectError(await postLatest(`/invoices/${draft.id}/send`, EMAIL), 502, "email_failed");
		expect((await makeInvoice()).number).toBe("INV-0003");
	});
});

describe("closing", () => {
	it("waits for the running email, then refuses new ones", async () => {
		const draft = await makeInvoice({ markSent: false });
		const other = await makeInvoice();
		let closing: Promise<void> | undefined;
		let isDone = false;
		smtp.onMessage(async () => {
			closing ??= finishSending().then(() => {
				isDone = true;
			});
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(isDone).toBe(false);
		});
		expect((await postLatest(`/invoices/${draft.id}/send`, EMAIL)).body.invoice.number).toBe("INV-0002");
		await closing;
		expectError(await postLatest(`/invoices/${other.id}/send`, EMAIL), 503, "stopping");
	});
});
