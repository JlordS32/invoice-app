import type { InvoiceDetail } from "@shared/contract";
import type { EventSubject } from "@/features/events";
import { settingsService, today } from "@/features/settings";
import { errors } from "@/utils/errors";
import { toDetail } from "./invoices.mapper";
import { invoicesRepository, type InvoiceRecord } from "./invoices.repository";

export const loadInvoice = (id: string): InvoiceRecord => {
	const record = invoicesRepository.byId(id);
	if (!record) throw errors.invoiceNotFound({ id });
	return record;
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
