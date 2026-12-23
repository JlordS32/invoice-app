import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dueStage, remindersService } from "@/features/reminders";
import { configure, EMAIL, get, makeClient, makeInvoice, patchLatest, pay, postLatest, setNow } from "./helpers";
import { startSmtp, type FakeSmtp } from "./smtp";

let smtp: FakeSmtp;
const noon = (day: string) => setNow(`${day}T02:00:00Z`);
const run = async (day: string) => {
	noon(day);
	await remindersService.run();
	return smtp.received.length;
};

beforeEach(async () => {
	noon("2026-06-01");
	configure({ email: { autoReminders: true, attachPdf: false } });
	smtp = await startSmtp();
});

afterEach(async () => {
	vi.restoreAllMocks();
	await smtp.close();
});

const dueOnTheTenth = { paymentDue: "2026-06-10" };

describe("automatic reminders", () => {
	it("picks one stage at a time", () => {
		const stage = (day: string, reminderStage: number | null = null) =>
			dueStage({ paymentDue: "2026-06-10", sentOn: null, emailedAt: null, reminderStage }, [3, 7, 14], day);
		expect(stage("2026-06-12")).toBeNull();
		expect(stage("2026-06-13")).toBe(3);
		expect(stage("2026-06-13", 3)).toBeNull();
		expect(stage("2026-08-01")).toBe(14);
		expect(stage("2026-08-01", 14)).toBeNull();
	});

	it("stays quiet at night in the business time zone", async () => {
		await makeInvoice(dueOnTheTenth);
		setNow("2026-06-13T13:30:00Z");
		await remindersService.run();
		expect(smtp.received).toHaveLength(0);
		expect(await run("2026-06-14")).toBe(1);
	});

	it("sends once per threshold", async () => {
		const { id } = await makeInvoice(dueOnTheTenth);
		expect(await run("2026-06-12")).toBe(0);
		expect(await run("2026-06-13")).toBe(1);
		expect(await run("2026-06-13")).toBe(1);
		expect(await run("2026-06-16")).toBe(1);
		expect(await run("2026-06-17")).toBe(2);
		expect(await run("2026-06-24")).toBe(3);
		expect(await run("2026-07-30")).toBe(3);
		expect(smtp.received[0]?.data).toContain("Subject: Reminder: invoice INV-0001 was due 10 Jun 2026");
		expect((await get(`/invoices/${id}`)).body.lastReminderAt).toBe(Date.parse("2026-06-24T02:00:00Z"));
	});

	it("sends one, not three, after a long break", async () => {
		await makeInvoice(dueOnTheTenth);
		expect(await run("2026-07-30")).toBe(1);
		expect(await run("2026-07-31")).toBe(1);
	});

	it("waits a day after a reminder sent by hand", async () => {
		const { id } = await makeInvoice(dueOnTheTenth);
		noon("2026-06-13");
		await postLatest(`/invoices/${id}/remind`, EMAIL);
		expect(await run("2026-06-13")).toBe(1);
		expect(await run("2026-06-14")).toBe(2);
	});

	it("starts again when the due date moves", async () => {
		const { id } = await makeInvoice(dueOnTheTenth);
		await run("2026-06-24");
		await patchLatest(`/invoices/${id}`, { paymentDue: "2026-07-01" });
		expect(await run("2026-07-03")).toBe(1);
		expect(await run("2026-07-04")).toBe(2);
	});

	it("skips drafts, paid, void, archived and clients without email", async () => {
		await makeInvoice({ ...dueOnTheTenth, markSent: false });
		const paid = await makeInvoice(dueOnTheTenth);
		await pay(paid.id, 100, "2026-06-01");
		const voided = await makeInvoice(dueOnTheTenth);
		await postLatest(`/invoices/${voided.id}/void`);
		const archived = await makeInvoice(dueOnTheTenth);
		await patchLatest(`/invoices/${archived.id}`, { archived: true });
		const silent = await makeClient({ email: null });
		await makeInvoice(dueOnTheTenth, silent.id);
		expect(await run("2026-07-30")).toBe(0);
	});

	it("does nothing when it is off", async () => {
		await makeInvoice(dueOnTheTenth);
		configure({ email: { autoReminders: false } });
		expect(await run("2026-07-30")).toBe(0);
	});

	it("tries again the next day after a failure", async () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		const { id } = await makeInvoice(dueOnTheTenth);
		smtp.refuse("DATA");
		await run("2026-06-13");
		await run("2026-06-13");
		const failures = (await get(`/events?invoiceId=${id}`)).body.data.filter((e: { type: string }) => e.type === "email_failed");
		expect(failures).toHaveLength(1);
		smtp.refuse(null);
		expect(await run("2026-06-14")).toBe(1);
	});
});
