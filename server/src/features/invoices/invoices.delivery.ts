import type { InvoiceDetail } from "@shared/contract";
import { inTransaction } from "@/db/client";
import { emailService, fillTemplate, type Attachment } from "@/features/email";
import { eventsService } from "@/features/events";
import { pdfFileName, pdfService } from "@/features/pdf";
import { settingsService } from "@/features/settings";
import { clock } from "@/utils/clock";
import { errors } from "@/utils/errors";
import { formatCents, formatDay } from "@/utils/format";
import { HttpError } from "@/utils/http-error";
import { toCents } from "@/utils/money";
import { holdNumber, whileSending } from "./invoices.activity";
import { applyIssue, planIssue, withPlan } from "./invoices.lifecycle";
import { describeInvoice, invoiceDetail, loadInvoice, subjectOf } from "./invoices.load";
import { invoicesRepository, type InvoiceRecord } from "./invoices.repository";
import type { EmailMessage } from "./invoices.validation";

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

const deliver = async (record: InvoiceRecord, shown: InvoiceRecord, message: EmailMessage) => {
	const invoice = describeInvoice(shown);
	const values = placeholdersFor(invoice);
	const attachments = message.attachPdf ? [await renderPdf(invoice)] : [];
	try {
		await emailService.send({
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

export const markEmailed = (id: string, to: string[]): void => {
	invoicesRepository.update(id, { emailedAt: clock.now() });
	eventsService.record("invoice_emailed", subjectOf(loadInvoice(id)), { message: to.join(", ") });
};

export const markReminded = (id: string, to: string[]): void => {
	invoicesRepository.update(id, { lastReminderAt: clock.now() });
	eventsService.record("reminder_sent", subjectOf(loadInvoice(id)), { message: to.join(", ") });
};

export const sendInvoice = async (id: string, message: EmailMessage): Promise<InvoiceDetail> => {
	loadInvoice(id);
	emailService.assertReady();
	return whileSending(id, async () => {
		const record = loadInvoice(id);
		if (record.invoice.status === "void") throw errors.invoiceNotSendable({ id });
		const plan = record.invoice.status === "draft" ? planIssue(record) : null;
		const release = plan ? holdNumber(plan.columns.number) : () => undefined;
		try {
			await deliver(record, plan ? withPlan(record, plan) : record, message);
			return inTransaction(() => {
				if (plan) applyIssue(id, plan);
				markEmailed(id, message.to);
				return invoiceDetail(id);
			});
		} finally {
			release();
		}
	});
};

export const remindClient = async (id: string, message: EmailMessage): Promise<InvoiceDetail> => {
	loadInvoice(id);
	emailService.assertReady();
	return whileSending(id, async () => {
		const record = loadInvoice(id);
		if (record.invoice.status !== "pending") throw errors.invoiceNotRemindable({ id });
		await deliver(record, record, message);
		return inTransaction(() => {
			markReminded(id, message.to);
			return invoiceDetail(id);
		});
	});
};
