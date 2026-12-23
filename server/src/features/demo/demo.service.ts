import type { InvoiceDetail } from "@shared/contract";
import { inTransaction } from "@/db/client";
import { isWorkspaceEmpty } from "@/db/workspace";
import { clientsService } from "@/features/clients";
import {
	invoicesService,
	markReminded,
	recordEmailed,
	voidInvoice,
} from "@/features/invoices";
import { paymentsService } from "@/features/payments";
import { recurringService } from "@/features/recurring";
import { settingsService, today } from "@/features/settings";
import { addDays, DAY_MS } from "@/utils/calendar";
import { at, clock } from "@/utils/clock";
import { errors } from "@/utils/errors";
import { fromCents, toCents } from "@/utils/money";
import { DEMO_CLIENTS } from "./demo.clients";
import { DEMO_INVOICES, type DemoInvoice, type DemoPayment } from "./demo.invoices";
import { emptyWorkspace } from "./demo.repository";
import { demoSettings } from "./demo.settings";

const OLDEST_DAYS = 690;

const daysAgo = (now: number, days: number) => now - days * DAY_MS;

const versionOf = (id: string): number => invoicesService.get(id).version;

const addPayment = (invoice: InvoiceDetail, { share, method }: DemoPayment) =>
	paymentsService.record(invoice.id, {
		amount: fromCents(Math.round(toCents(invoice.total) * share)),
		date: today(),
		method,
		version: versionOf(invoice.id),
	});

const addInvoice = (sample: DemoInvoice, clientId: string, now: number): void => {
	const after = <T>(days: number, run: () => T) => at(daysAgo(now, sample.daysAgo - days), run);
	const invoice = after(0, () => {
		const createdAt = today();
		return invoicesService.create({
			clientId,
			description: sample.description,
			createdAt,
			paymentDue: addDays(createdAt, sample.terms),
			paymentTerms: sample.terms,
			discountPercent: sample.discountPercent,
			items: sample.items,
		});
	});
	if (sample.draft) return;
	const to = invoice.client.email ? [invoice.client.email] : [];
	after(0, () => recordEmailed(invoice.id, to));
	if (sample.voided) after(2, () => voidInvoice(invoice.id, versionOf(invoice.id)));
	for (const payment of sample.payments ?? [])
		after(payment.afterDays, () => addPayment(invoice, payment));
	if (sample.remindedAfterDays !== undefined)
		after(sample.remindedAfterDays, () => markReminded(invoice.id, to));
};

const addRepeatInvoice = (clientId: string): void => {
	recurringService.create({
		clientId,
		description: "Monthly design support",
		notes: null,
		frequency: "monthly",
		nextDate: addDays(today(), 9),
		endDate: null,
		active: true,
		paymentTerms: 14,
		taxRate: settingsService.get().invoicing.taxRate,
		discountPercent: 0,
		items: [{ name: "Design support, hours", quantity: 6, price: 120 }],
	});
};

export const demoService = {
	fill(): void {
		inTransaction(() => {
			if (settingsService.isDemo() || !isWorkspaceEmpty()) throw errors.workspaceNotEmpty();
			const { timezone } = settingsService.get().business;
			settingsService.startDemo();
			settingsService.update(demoSettings(timezone));
			const now = clock.now();
			const clientIds = at(daysAgo(now, OLDEST_DAYS), () =>
				Object.fromEntries(
					Object.entries(DEMO_CLIENTS).map(([key, client]) => [
						key,
						clientsService.create(client).id,
					]),
				),
			);
			for (const sample of DEMO_INVOICES)
				addInvoice(sample, clientIds[sample.client] ?? "", now);
			addRepeatInvoice(clientIds.physio ?? "");
		});
	},

	clear(): void {
		inTransaction(() => {
			if (!settingsService.isDemo()) throw errors.notDemo();
			emptyWorkspace();
			settingsService.endDemo();
		});
	},
};
