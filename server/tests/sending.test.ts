import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { settingsService } from "@/features/settings";
import { configure, EMAIL, makeInvoice, NOW, patch, postLatest, setNow } from "./helpers";
import { startSmtp, type FakeSmtp } from "./smtp";

let smtp: FakeSmtp;

beforeEach(async () => {
	setNow(NOW);
	configure();
	smtp = await startSmtp();
});

afterEach(() => smtp.close());

const switchCurrency = async () =>
	(await patch("/settings", { business: { currency: "USD" } })).status;

describe("while an email is on its way", () => {
	it.each(["send", "remind"])("an issued invoice is tracked during %s", async (action) => {
		const { id } = await makeInvoice({ paymentDue: "2026-06-02" });
		let during: unknown;
		smtp.onMessage(() => {
			during = settingsService.unfinishedSends();
		});
		expect((await postLatest(`/invoices/${id}/${action}`, EMAIL)).status).toBe(200);
		expect(during).toEqual([{ number: "INV-0001", invoiceId: id }]);
		expect(settingsService.unfinishedSends()).toEqual([]);
	});

	it("tracking ends when the email fails", async () => {
		const { id } = await makeInvoice();
		smtp.refuse("RCPT");
		expect((await postLatest(`/invoices/${id}/send`, EMAIL)).status).toBe(502);
		expect(settingsService.unfinishedSends()).toEqual([]);
	});

	it("the currency of the first invoice can't change", async () => {
		const { id } = await makeInvoice({ markSent: false });
		let status = 0;
		smtp.onMessage(async () => {
			status = await switchCurrency();
		});
		await postLatest(`/invoices/${id}/send`, EMAIL);
		expect(status).toBe(409);
	});
});
