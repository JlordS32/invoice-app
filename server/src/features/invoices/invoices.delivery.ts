import type { EmailResult, InvoiceDetail } from "@shared/contract";
import { inTransaction } from "@/db/client";
import {
	emailService,
	fillTemplate,
	mayHaveArrived,
	type Attachment,
	type Delivery,
	type MissedCopy,
} from "@/features/email";
import { eventsService } from "@/features/events";
import { pdfFileName, pdfService } from "@/features/pdf";
import { settingsService } from "@/features/settings";
import { clock } from "@/utils/clock";
import { errors } from "@/utils/errors";
import { formatCents, formatDay } from "@/utils/format";
import { HttpError } from "@/utils/http-error";
import { toCents } from "@/utils/money";
import { whileSending } from "./invoices.activity";
import { applyIssue, claimIssue, firstSent, planIssue, trackSending, withPlan } from "./invoices.lifecycle";
import { assertVersion, describeInvoice, invoiceDetail, loadInvoice, subjectOf } from "./invoices.load";
import { invoicesRepository, type InvoiceRecord } from "./invoices.repository";
import type { EmailFields } from "./invoices.validation";

const placeholdersFor = (invoice: InvoiceDetail): Record<string, string> => ({
	number: invoice.number ?? "",
	client: invoice.client.name,
	description: invoice.description,
	total: formatCents(toCents(invoice.total), invoice.currency),
	due: formatCents(toCents(invoice.amountDue), invoice.currency),
	dueDate: formatDay(invoice.paymentDue),
	business: invoice.sender.name || settingsService.get().business.displayName,
});

export const renderPdf = async (invoice: InvoiceDetail): Promise<Attachment> => ({
	filename: pdfFileName(invoice),
	content: await pdfService.render(invoice),
	contentType: "application/pdf",
});

const deliver = async (
	record: InvoiceRecord,
	shown: InvoiceRecord,
	message: EmailFields,
): Promise<Delivery> => {
	const invoice = describeInvoice(shown);
	const values = placeholdersFor(invoice);
	const attachments = message.attachPdf ? [await renderPdf(invoice)] : [];
	try {
		return await emailService.send({
			to: message.to,
			cc: message.cc ?? [],
			subject: fillTemplate(message.subject, values),
			body: fillTemplate(message.body, values),
			attachments,
		});
	} catch (err) {
		if (err instanceof HttpError && err.code === "email_failed")
			eventsService.record("email_failed", subjectOf(record), { message: err.options.hint });
		throw err;
	}
};

const recordMissed = (id: string, missed: MissedCopy[]): void => {
	const subject = subjectOf(loadInvoice(id));
	for (const { address, reason } of missed)
		eventsService.record("email_failed", subject, {
			message: `Not delivered to ${address}. ${reason}`,
		});
};

const finish = async (id: string, delivery: Delivery, save: () => void): Promise<EmailResult> => {
	inTransaction(() => {
		save();
		recordMissed(id, delivery.missed);
	});
	const missed = await delivery.sendCopies();
	const refused = [...delivery.missed, ...missed].map(({ address }) => address);
	return inTransaction(() => {
		recordMissed(id, missed);
		return { invoice: invoiceDetail(id), refused };
	});
};

const markEmailed = (id: string, to: string[]): void => {
	const record = loadInvoice(id);
	invoicesRepository.update(id, { ...firstSent(record), emailedAt: clock.now() });
	eventsService.record("invoice_emailed", subjectOf(record), {
		amount: record.invoice.total,
		message: to.join(", "),
	});
};

export const recordEmailed = (id: string, to: string[]): void =>
	inTransaction(() => {
		applyIssue(id, planIssue(loadInvoice(id)));
		markEmailed(id, to);
	});

export const markReminded = (id: string, to: string[]): void => {
	invoicesRepository.update(id, { lastReminderAt: clock.now() });
	eventsService.record("reminder_sent", subjectOf(loadInvoice(id)), { message: to.join(", ") });
};

export const sendInvoice = async (id: string, message: EmailFields): Promise<EmailResult> => {
	loadInvoice(id);
	emailService.assertReady();
	return whileSending(id, async () => {
		const record = loadInvoice(id);
		assertVersion(record, message.version);
		if (record.invoice.status === "void") throw errors.invoiceNotSendable({ id });
		const plan = record.invoice.status === "draft" ? claimIssue(record) : null;
		const endTracking = trackSending(record);
		const delivery = await deliver(record, plan ? withPlan(record, plan) : record, message).catch(
			(err: unknown) => {
				endTracking();
				if (mayHaveArrived(err)) plan?.keepUnused();
				else plan?.giveBack();
				throw err;
			},
		);
		return finish(id, delivery, () => {
			endTracking();
			if (plan) applyIssue(id, plan);
			markEmailed(id, delivery.accepted);
		});
	});
};

export const remindClient = async (id: string, message: EmailFields): Promise<EmailResult> => {
	loadInvoice(id);
	emailService.assertReady();
	return whileSending(id, async () => {
		const record = loadInvoice(id);
		assertVersion(record, message.version);
		if (record.invoice.status !== "pending") throw errors.invoiceNotRemindable({ id });
		const endTracking = trackSending(record);
		const delivery = await deliver(record, record, message).catch((err: unknown) => {
			endTracking();
			throw err;
		});
		return finish(id, delivery, () => {
			endTracking();
			markReminded(id, delivery.accepted);
		});
	});
};
