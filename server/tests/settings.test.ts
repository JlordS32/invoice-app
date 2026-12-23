import { beforeEach, describe, expect, it } from "vitest";
import { sqlite } from "@/db/client";
import { defaultSettings } from "@/features/settings/settings.defaults";
import { configure, expectError, get, makeInvoice, NOW, patch, setNow } from "./helpers";

beforeEach(() => setNow(NOW));

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const logo = (bytes: Buffer, type = "png") => `data:image/${type};base64,${bytes.toString("base64")}`;

describe("settings", () => {
	it("starts with empty business details and the machine's time zone", async () => {
		const { body } = await get("/settings");
		expect(body).toEqual(defaultSettings());
		expect(body.business).toMatchObject({ displayName: "", timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
		expect(body.invoicing).toMatchObject({ prefix: "INV-", nextNumber: 1, padding: 4, paymentTerms: 14, taxRegistered: false, taxLabel: "GST", taxRate: 10 });
		expect(body.template.footerNote).toBe("Thank you for your business.");
		expect(body.email.reminderDays).toEqual([3, 7, 14]);
		expect((await get("/system")).body).toMatchObject({ setupComplete: false, empty: true, demo: false });
	});

	it("changes only what was sent, and stores it", async () => {
		await patch("/settings", { business: { displayName: " Studio ", address: { city: "Perth" } } });
		const res = await patch("/settings", { business: { address: { street: "1 St" } }, email: { reminderDays: [7, 3, 7] } });
		expect(res.status).toBe(200);
		expect(res.body.business).toMatchObject({ displayName: "Studio", address: { street: "1 St", city: "Perth" } });
		expect(res.body.email).toMatchObject({ reminderDays: [3, 7], attachPdf: true });
		expect(sqlite.prepare("select count(*) as n from settings").get()).toEqual({ n: 2 });
		expect((await get("/system")).body.setupComplete).toBe(true);
	});

	it("starts without a tax name or rate outside Australia", async () => {
		const tax = async (currency: string) => (await patch("/settings", { business: { currency } })).body.invoicing;
		expect(await tax("USD")).toMatchObject({ taxLabel: "Tax", taxRate: 0 });
		expect(await tax("AUD")).toMatchObject({ taxLabel: "GST", taxRate: 10 });
		await patch("/settings", { invoicing: { taxLabel: "VAT", taxRate: 20 } });
		expect(await tax("GBP")).toMatchObject({ taxLabel: "VAT", taxRate: 20 });
	});

	it.each([
		[{ business: { email: "nope" } }, "business.email"],
		[{ business: { timezone: "Nowhere/City" } }, "business.timezone"],
		[{ business: { currency: "XXX" } }, "business.currency"],
		[{ business: { website: "javascript:alert(1)" } }, "business.website"],
		[{ email: { replyTo: "a@b" } }, "email.replyTo"],
		[{ email: { reminderDays: [0] } }, "email.reminderDays.0"],
		[{ email: { subject: "a\nBcc: x@example.com" } }, "email.subject"],
		[{ template: { accent: "red" } }, "template.accent"],
		[{ template: { accent: "#12345" } }, "template.accent"],
		[{ invoicing: { taxRate: -1 } }, "invoicing.taxRate"],
		[{ invoicing: { nextNumber: 1.5 } }, "invoicing.nextNumber"],
		[{ invoicing: { prefix: "<b>" } }, "invoicing.prefix"],
		[{ surprise: {} }, "(root)"],
	])("rejects %j", async (body, path) => {
		const res = await patch("/settings", body);
		expectError(res, 400, "validation_error");
		expect(res.body.error.details.issues[0].path).toBe(path);
	});

	it("takes real pictures only as a logo", async () => {
		const save = (value: string | null) => patch("/settings", { business: { logo: value } });
		const allowed = [
			logo(PNG),
			logo(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), "jpeg"),
			logo(Buffer.from("RIFF0000WEBPVP8 "), "webp"),
			logo(Buffer.concat([PNG, Buffer.alloc(300 * 1024 - PNG.length)])),
		];
		for (const value of allowed) expect((await save(value)).body.business.logo).toBe(value);
		const refused = [
			logo(Buffer.from("<svg onload=alert(1)>"), "png"),
			logo(Buffer.from("<svg/>"), "svg+xml"),
			logo(PNG, "jpeg"),
			"https://example.com/logo.png",
			logo(Buffer.concat([PNG, Buffer.alloc(300 * 1024)])),
		];
		for (const value of refused) expectError(await save(value), 400, "validation_error");
		expect((await save(null)).body.business.logo).toBeNull();
	});

	it("does not call the bank code a BSB, because only Australia does", async () => {
		const res = await patch("/settings", { banking: { bsb: "1".repeat(201) } });
		expect(JSON.stringify(res.body)).not.toMatch(/BSB/);
	});

	it("locks the currency once an invoice is issued", async () => {
		configure({ business: { currency: "NZD" } });
		await makeInvoice({ markSent: false });
		configure({ business: { currency: "USD" } });
		expect((await makeInvoice()).currency).toBe("USD");
		expectError(await patch("/settings", { business: { currency: "AUD" } }), 409, "currency_locked");
		expect((await patch("/settings", { business: { currency: "USD", phone: "1" } })).status).toBe(200);
	});
});
