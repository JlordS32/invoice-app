import type { InvoiceDetail } from "@shared/contract";
import { inTransaction } from "@/db/client";
import type { InvoiceInsert } from "@/db/schema";
import { partyOf } from "@/features/clients";
import { eventsService } from "@/features/events";
import { settingsService, today } from "@/features/settings";
import { clock } from "@/utils/clock";
import { errors } from "@/utils/errors";
import { assertIdle } from "./invoices.activity";
import { assertVersion, invoiceDetail, loadInvoice, lockedError, subjectOf } from "./invoices.load";
import { senderOf } from "./invoices.mapper";
import { invoicesRepository, type InvoiceRecord } from "./invoices.repository";

export interface IssuePlan {
	sequence: number;
	columns: Partial<InvoiceInsert> & { number: string };
}

export interface ClaimedPlan extends IssuePlan {
	giveBack: () => void;
	keepUnused: () => void;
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

export const applyIssue = (id: string, plan: IssuePlan): InvoiceRecord => {
	invoicesRepository.update(id, plan.columns);
	settingsService.useNumber(plan.sequence, plan.columns.number);
	eventsService.nameInvoice(id, plan.columns.number);
	return settleInvoice(id);
};

const issueDraft = (record: InvoiceRecord): InvoiceRecord => {
	const issued = applyIssue(record.invoice.id, planIssue(record));
	eventsService.record("invoice_issued", subjectOf(issued), { amount: issued.invoice.total });
	return issued;
};

export const firstSent = ({ invoice }: InvoiceRecord): Partial<InvoiceInsert> =>
	invoice.sentAt === null ? { sentAt: clock.now(), sentOn: today() } : {};

export const claimIssue = (record: InvoiceRecord): ClaimedPlan =>
	inTransaction(() => {
		const plan = planIssue(record);
		const release = settingsService.claimNumber(
			plan.sequence,
			plan.columns.number,
			record.invoice.id,
		);
		return {
			...plan,
			giveBack: () => inTransaction(release),
			keepUnused: () => inTransaction(() => settingsService.endSending(plan.columns.number)),
		};
	});

export const trackSending = ({ invoice }: InvoiceRecord): (() => void) => {
	const { id, number } = invoice;
	if (!number) return () => undefined;
	inTransaction(() => settingsService.startSending(number, id));
	return () => settingsService.endSending(number);
};

export const issueInvoice = (id: string, version: number): InvoiceDetail =>
	inTransaction(() => {
		const record = loadInvoice(id);
		assertIdle(id);
		assertVersion(record, version);
		if (record.invoice.status !== "draft") throw errors.invoiceNotDraft({ id });
		issueDraft(record);
		return invoiceDetail(id);
	});

const isEditedSinceSent = (id: string): boolean =>
	eventsService.latestOf(id, ["invoice_edited", "invoice_emailed", "invoice_marked_sent"]) ===
	"invoice_edited";

export const markSent = (id: string, version: number): InvoiceDetail =>
	inTransaction(() => {
		const record = loadInvoice(id);
		assertIdle(id);
		assertVersion(record, version);
		if (record.invoice.status === "void") throw errors.invoiceNotSendable({ id });
		if (record.invoice.sentAt !== null && !isEditedSinceSent(id)) return invoiceDetail(id);
		const issued = record.invoice.status === "draft" ? issueDraft(record) : record;
		invoicesRepository.update(id, firstSent(issued));
		eventsService.record("invoice_marked_sent", subjectOf(issued));
		return invoiceDetail(id);
	});

export const voidInvoice = (id: string, version: number): InvoiceDetail =>
	inTransaction(() => {
		const record = loadInvoice(id);
		assertIdle(id);
		assertVersion(record, version);
		const { status, total } = record.invoice;
		if (status === "draft") throw errors.invoiceNotVoidable({ id });
		if (status === "void") throw lockedError(record);
		if (record.payments.length > 0) throw errors.invoiceHasPayments({ id });
		invoicesRepository.update(id, { status: "void", paidOn: null });
		eventsService.record("invoice_voided", subjectOf(record), { amount: total });
		return invoiceDetail(id);
	});
