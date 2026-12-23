import type { ClientDto, InvoiceDetail, InvoiceInput, SettingsPatch } from "@shared/contract";
import request from "supertest";
import { expect } from "vitest";
import { buildApp } from "@/app";
import { settingsService } from "@/features/settings";
import { settingsPatchSchema } from "@/features/settings/settings.validation";
import { clock } from "@/utils/clock";

export const app = buildApp("/nowhere");
export const API = "/api/v1";

export const NOW = Date.parse("2026-06-15T02:00:00Z");
export const TODAY = "2026-06-15";

export const setNow = (moment: number | string): void => {
	const value = typeof moment === "string" ? Date.parse(moment) : moment;
	clock.now = () => value;
};

export const configure = (patch: SettingsPatch = {}): void => {
	settingsService.update(
		settingsPatchSchema.parse({
			...patch,
			business: { displayName: "Test Studio", timezone: "Australia/Sydney", ...patch.business },
		}),
	);
};

export const get = (path: string) => request(app).get(API + path);

export const versionOf = async (path: string): Promise<number> => {
	const [, kind, id] = path.split("/");
	if (kind === "invoices") return (await get(`/invoices/${id}`)).body.version ?? 1;
	const repeats = (await get("/recurring")).body as { id: string; version: number }[];
	return repeats.find((repeat) => repeat.id === id)?.version ?? 1;
};

export const post = (path: string, body: object = {}) => request(app).post(API + path).send(body);
export const patch = (path: string, body: object) => request(app).patch(API + path).send(body);
export const patchLatest = async (path: string, body: object) =>
	patch(path, { ...body, version: await versionOf(path) });
export const postLatest = async (path: string, body: object = {}) =>
	post(path, { ...body, version: await versionOf(path) });
export const remove = (path: string) => request(app).delete(API + path);

export const expectError = (
	res: { status: number; body: { error?: { code: string; userMessage?: string } } },
	status: number,
	code: string,
): void => {
	expect({ status: res.status, code: res.body.error?.code }).toEqual({ status, code });
	expect(res.body.error?.userMessage).toBeTruthy();
};

export const makeClient = async (overrides: object = {}): Promise<ClientDto> => {
	const res = await post("/clients", { name: "Acme", email: "acme@example.com", ...overrides });
	expect(res.status).toBe(201);
	return res.body;
};

export const invoiceInput = (
	clientId: string,
	overrides: Partial<InvoiceInput> = {},
): InvoiceInput => ({
	clientId,
	description: "Design work",
	createdAt: "2026-06-01",
	paymentDue: "2026-06-30",
	paymentTerms: 29,
	items: [{ name: "Design", quantity: 1, price: 100 }],
	...overrides,
});

export const makeInvoice = async (
	overrides: Partial<InvoiceInput> = {},
	clientId?: string,
): Promise<InvoiceDetail> => {
	const owner = clientId ?? (await makeClient()).id;
	const res = await post("/invoices", invoiceInput(owner, { markSent: true, ...overrides }));
	expect(res.body).toHaveProperty("id");
	return res.body;
};

export const pay = (invoiceId: string, amount: number, date = TODAY) =>
	postLatest(`/invoices/${invoiceId}/payments`, { amount, date, method: "bank" });

export const EMAIL = {
	to: "acme@example.com",
	subject: "Invoice {number}",
	body: "Hi {client}, {total} is due {dueDate}.",
	attachPdf: false,
};
