import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "@/config/env";
import { pdfService } from "@/features/pdf";
import { configure, EMAIL, expectError, get, makeInvoice, NOW, patchLatest, pay, post, postLatest, setNow } from "./helpers";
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

const eventTypes = async (id: string) =>
	(await get(`/events?invoiceId=${id}`)).body.data.map((e: { type: string }) => e.type);

describe("sending", () => {
	it("issues a draft, fills the placeholders and records it", async () => {
		const draft = await makeInvoice({ markSent: false });
		const res = await postLatest(`/invoices/${draft.id}/send`, { ...EMAIL, cc: "boss@example.com" });
		expect(res.status).toBe(200);
		expect(res.body.invoice).toMatchObject({ status: "pending", number: "INV-0001", emailedAt: NOW, sentAt: NOW });
		expect(res.body.refused).toEqual([]);
		const [mail] = smtp.received;
		expect(mail?.from).toBe("studio@example.com");
		expect(smtp.received.map((m) => m.to)).toEqual([["acme@example.com"], ["boss@example.com"]]);
		expect(mail?.data).toContain("Cc: boss@example.com");
		expect(mail?.data).toContain("Subject: Invoice INV-0001");
		expect(plainText(mail?.data ?? "")).toContain("Hi Acme, $100.00 is due 30 Jun 2026.");
		expect(await eventTypes(draft.id)).toEqual(["invoice_emailed", "invoice_created"]);
	});

	it("escapes the HTML version and sets Reply-To and a hidden copy", async () => {
		configure({ business: { email: "me@example.com" }, email: { bccSelf: true } });
		const { id } = await makeInvoice();
		await postLatest(`/invoices/${id}/send`, { ...EMAIL, body: "One <script>\n\nTwo" });
		const [mail] = smtp.received;
		expect(mail?.data).toContain("<p>One &lt;script&gt;</p>");
		expect(mail?.data).toContain("Reply-To: me@example.com");
		expect(mail?.data).not.toMatch(/^Bcc:/m);
		expect(smtp.received.map((m) => m.to)).toEqual([["acme@example.com"], ["me@example.com"]]);
	});

	it("attaches the PDF of the invoice as it will be issued", async () => {
		const render = vi.spyOn(pdfService, "render").mockResolvedValue(Buffer.from("%PDF-fake"));
		const draft = await makeInvoice({ markSent: false });
		await postLatest(`/invoices/${draft.id}/send`, { ...EMAIL, attachPdf: true });
		expect(render.mock.calls[0]?.[0]).toMatchObject({ number: "INV-0001", status: "pending", sender: { name: "Test Studio" } });
		expect(smtp.received[0]?.data).toContain("filename=INV-0001.pdf");
	});

	it.each(["RCPT", "DATA"] as const)("changes nothing when the server refuses at %s", async (step) => {
		const draft = await makeInvoice({ markSent: false });
		const before = (await get(`/invoices/${draft.id}`)).body;
		smtp.refuse(step);
		const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
		const res = await postLatest(`/invoices/${draft.id}/send`, EMAIL);
		expectError(res, 502, "email_failed");
		expect(JSON.stringify([res.body, error.mock.calls])).not.toMatch(/secret|user:/);
		expect((await get(`/invoices/${draft.id}`)).body).toEqual(before);
		expect((await get("/settings")).body.invoicing.nextNumber).toBe(1);
		expect(await eventTypes(draft.id)).toEqual(["email_failed", "invoice_created"]);
	});

	it("explains a wrong password and a missing server", async () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		const { id } = await makeInvoice();
		const { port } = new URL(env.SMTP_URL ?? "");
		env.SMTP_URL = `smtp://user:wrong@127.0.0.1:${port}`;
		const refused = await postLatest(`/invoices/${id}/send`, EMAIL);
		expectError(refused, 502, "email_failed");
		expect(refused.body.error.hint).toMatch(/password/);
		env.SMTP_URL = "smtp://127.0.0.1:1";
		expect((await postLatest(`/invoices/${id}/send`, EMAIL)).body.error.hint).toMatch(/could not be reached/);
	});

	it("holds the invoice and its number while the email is on its way", async () => {
		const draft = await makeInvoice({ markSent: false });
		let during: { status: number; number: string } | undefined;
		smtp.onMessage(async () => {
			expectError(await patchLatest(`/invoices/${draft.id}`, { description: "x" }), 409, "invoice_busy");
			expectError(await postLatest(`/invoices/${draft.id}/send`, EMAIL), 409, "invoice_busy");
			during = { status: 200, number: (await makeInvoice()).number ?? "" };
		});
		const res = await postLatest(`/invoices/${draft.id}/send`, EMAIL);
		expect(res.body.invoice.number).toBe("INV-0001");
		expect(during?.number).toBe("INV-0002");
		expect((await get("/settings")).body.invoicing.nextNumber).toBe(3);
	});

	it("needs a mail server and real addresses", async () => {
		const { id } = await makeInvoice();
		expectError(await postLatest(`/invoices/${id}/send`, { ...EMAIL, to: "nope" }), 400, "validation_error");
		expectError(await postLatest(`/invoices/${id}/send`, { ...EMAIL, subject: "a\r\nBcc: x@example.com" }), 400, "validation_error");
		env.SMTP_URL = undefined;
		for (const path of [`/invoices/${id}/send`, `/invoices/${id}/remind`])
			expectError(await postLatest(path, EMAIL), 409, "email_not_configured");
		expectError(await post("/email/test", { to: "a@example.com" }), 409, "email_not_configured");
		expect((await get("/system")).body.email).toEqual({ configured: false, from: null });
	});

	it("sends a test message", async () => {
		expect((await post("/email/test", { to: "a@example.com" })).status).toBe(204);
		expect(smtp.received[0]?.to).toEqual(["a@example.com"]);
	});
});

describe("reminding", () => {
	it("needs an issued invoice with money owing", async () => {
		const { id } = await makeInvoice();
		const res = await postLatest(`/invoices/${id}/remind`, { ...EMAIL, body: "{due} left" });
		expect(res.body.refused).toEqual([]);
		expect(res.body.invoice).toMatchObject({ lastReminderAt: NOW, emailedAt: null });
		expect((await eventTypes(id))[0]).toBe("reminder_sent");
		await pay(id, 100);
		expectError(await postLatest(`/invoices/${id}/remind`, EMAIL), 409, "invoice_not_remindable");
		const draft = await makeInvoice({ markSent: false });
		expectError(await postLatest(`/invoices/${draft.id}/remind`, EMAIL), 409, "invoice_not_remindable");
		await postLatest(`/invoices/${(await makeInvoice()).id}/void`);
	});

	it("never emails a void invoice", async () => {
		const { id } = await makeInvoice();
		await postLatest(`/invoices/${id}/void`);
		expectError(await postLatest(`/invoices/${id}/send`, EMAIL), 409, "invoice_not_sendable");
		expect(smtp.received).toEqual([]);
	});
});
