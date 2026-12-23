import type { InvoiceDetail } from "@shared/contract";
import { inTransaction } from "@/db/client";
import { eventsService } from "@/features/events";
import {
	assertIdle,
	assertVersion,
	invoiceDetail,
	loadInvoice,
	settleInvoice,
	subjectOf,
} from "@/features/invoices";
import { settingsService, today } from "@/features/settings";
import { clock } from "@/utils/clock";
import { errors } from "@/utils/errors";
import { formatCents } from "@/utils/format";
import { newPaymentId } from "@/utils/id";
import { toCents } from "@/utils/money";
import { fieldError } from "@/utils/validation-error";
import { paymentsRepository } from "./payments.repository";
import type { PaymentFields } from "./payments.validation";

export const paymentsService = {
	record(invoiceId: string, fields: PaymentFields): InvoiceDetail {
		return inTransaction(() => {
			const record = loadInvoice(invoiceId);
			const { invoice } = record;
			assertIdle(invoiceId);
			assertVersion(record, fields.version);
			if (invoice.status === "draft" || invoice.status === "void")
				throw errors.invoiceNotPayable({ id: invoiceId });
			if (fields.date > today()) throw fieldError("date", "The date can't be in the future.");
			const amount = toCents(fields.amount);
			const due = invoice.total - invoice.amountPaid;
			if (amount > due) {
				const currency = invoice.currency ?? settingsService.get().business.currency;
				throw errors.paymentTooLarge(formatCents(due, currency));
			}
			paymentsRepository.insert({
				id: newPaymentId(),
				invoiceId,
				amount,
				date: fields.date,
				method: fields.method,
				note: fields.note ?? null,
				createdAt: clock.now(),
			});
			const settled = settleInvoice(invoiceId);
			eventsService.record("payment_received", subjectOf(settled), { amount });
			if (settled.invoice.status === "paid")
				eventsService.record("invoice_paid", subjectOf(settled), {
					amount: settled.invoice.total,
				});
			return invoiceDetail(invoiceId);
		});
	},

	remove(invoiceId: string, paymentId: string): InvoiceDetail {
		return inTransaction(() => {
			const record = loadInvoice(invoiceId);
			assertIdle(invoiceId);
			const payment = record.payments.find((p) => p.id === paymentId);
			if (!payment) throw errors.paymentNotFound({ id: paymentId });
			paymentsRepository.delete(paymentId);
			eventsService.record("payment_removed", subjectOf(settleInvoice(invoiceId)), {
				amount: payment.amount,
			});
			return invoiceDetail(invoiceId);
		});
	},
};
