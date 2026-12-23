import type { InvoiceDetail } from "@shared/contract";
import { inTransaction } from "@/db/client";
import type { InvoiceInsert } from "@/db/schema";
import { partyOf } from "@/features/clients";
import { eventsService } from "@/features/events";
import { settingsService, today } from "@/features/settings";
import { clock } from "@/utils/clock";
import { errors } from "@/utils/errors";
import { assertIdle } from "./invoices.activity";
import { invoiceDetail, loadInvoice, lockedError, subjectOf } from "./invoices.load";
import { senderOf } from "./invoices.mapper";
import { invoicesRepository, type InvoiceRecord } from "./invoices.repository";

export interface IssuePlan {
	sequence: number;
	columns: Partial<InvoiceInsert> & { number: string };
}

export const planIssue = ({ client }: InvoiceRecord): IssuePlan => {
	if (!settingsService.isSetUp()) throw errors.setupIncomplete();
	const settings = settingsService.get();
	const { value, number } = settingsService.nextFree();
	return {
		sequence: value,
		columns: {
			number,
			status: "pending",
			currency: settings.business.currency,
			taxLabel: settings.invoicing.taxLabel,
			clientSnapshot: partyOf(client),
			senderSnapshot: senderOf(settings),
			sentAt: clock.now(),
			sentOn: today(),
		},
	};
};

export const withPlan = (record: InvoiceRecord, plan: IssuePlan): InvoiceRecord => ({
	...record,
	invoice: { ...record.invoice, ...plan.columns } as InvoiceRecord["invoice"],
});

export const settleInvoice = (id: string): InvoiceRecord => {
	const { invoice, payments } = loadInvoice(id);
	const amountPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);
	const isPaid = amountPaid >= invoice.total;
	invoicesRepository.update(id, {
		amountPaid,
		status: isPaid ? "paid" : "pending",
		paidOn: isPaid ? (payments.at(-1)?.date ?? today()) : null,
	});
	return loadInvoice(id);
};

export const applyIssue = (id: string, plan: IssuePlan): void => {
	invoicesRepository.update(id, plan.columns);
	settingsService.useNumber(plan.sequence, plan.columns.number);
	eventsService.nameInvoice(id, plan.columns.number);
	const record = settleInvoice(id);
	eventsService.record("invoice_issued", subjectOf(record), { amount: record.invoice.total });
};

export const claimIssue = (record: InvoiceRecord): IssuePlan & { giveBack: () => void } =>
	inTransaction(() => {
		const plan = planIssue(record);
		const release = settingsService.claimNumber(plan.sequence, plan.columns.number);
		return { ...plan, giveBack: () => inTransaction(release) };
	});

export const issueInvoice = (id: string): InvoiceDetail =>
	inTransaction(() => {
		const record = loadInvoice(id);
		assertIdle(id);
		if (record.invoice.status !== "draft") throw errors.invoiceNotDraft({ id });
		applyIssue(id, planIssue(record));
		return invoiceDetail(id);
	});

export const voidInvoice = (id: string): InvoiceDetail =>
	inTransaction(() => {
		const record = loadInvoice(id);
		assertIdle(id);
		const { status, total } = record.invoice;
		if (status === "draft") throw errors.invoiceNotVoidable({ id });
		if (status === "void") throw lockedError(record);
		if (record.payments.length > 0) throw errors.invoiceHasPayments({ id });
		invoicesRepository.update(id, { status: "void", paidOn: null });
		eventsService.record("invoice_voided", subjectOf(record), { amount: total });
		return invoiceDetail(id);
	});
