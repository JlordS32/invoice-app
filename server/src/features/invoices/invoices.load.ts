import type { InvoiceDetail } from "@shared/contract";
import type { EventSubject } from "@/features/events";
import { settingsService, today } from "@/features/settings";
import { errors } from "@/utils/errors";
import type { HttpError } from "@/utils/http-error";
import { toDetail } from "./invoices.mapper";
import { invoicesRepository, type InvoiceRecord } from "./invoices.repository";

export const loadInvoice = (id: string): InvoiceRecord => {
	const record = invoicesRepository.byId(id);
	if (!record) throw errors.invoiceNotFound({ id });
	return record;
};

export const assertVersion = ({ invoice }: InvoiceRecord, version: number): void => {
	if (version !== invoice.version)
		throw errors.invoiceChanged({ id: invoice.id, version: invoice.version });
};

export const lockedError = ({ invoice, payments }: InvoiceRecord): HttpError => {
	const details = { id: invoice.id, status: invoice.status };
	if (invoice.status === "void") return errors.invoiceLocked("void", details);
	return errors.invoiceLocked(payments.length > 0 ? "paid" : "nothingOwed", details);
};

export const describeInvoice = (record: InvoiceRecord): InvoiceDetail =>
	toDetail(record, { settings: settingsService.get(), today: today() });

export const invoiceDetail = (id: string): InvoiceDetail => describeInvoice(loadInvoice(id));

export const subjectOf = ({ invoice, client }: InvoiceRecord): EventSubject => ({
	invoiceId: invoice.id,
	invoiceNumber: invoice.number,
	clientId: client.id,
	clientName: invoice.clientSnapshot?.name ?? client.name,
});
