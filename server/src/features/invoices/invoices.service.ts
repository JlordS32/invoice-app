import type { InvoiceDetail, InvoiceSummary, LineItemInput, Page } from "@shared/contract";
import { inTransaction } from "@/db/client";
import type { InvoiceRow } from "@/db/schema";
import { clientsService } from "@/features/clients";
import { eventsService } from "@/features/events";
import { settingsService, today } from "@/features/settings";
import { addDays } from "@/utils/calendar";
import { errors } from "@/utils/errors";
import { newInvoiceId } from "@/utils/id";
import { fromCents } from "@/utils/money";
import { assertIdle } from "./invoices.activity";
import { checkedTotals, isSameWork, itemRows } from "./invoices.amounts";
import { markSent, settleInvoice } from "./invoices.lifecycle";
import { assertVersion, invoiceDetail, loadInvoice, lockedError, subjectOf } from "./invoices.load";
import { toSummary } from "./invoices.mapper";
import { listInvoices } from "./invoices.query";
import { invoicesRepository, type InvoiceRecord } from "./invoices.repository";
import type { InvoiceChange, InvoiceFields, InvoiceFilter } from "./invoices.validation";

export interface DraftFields {
	clientId: string;
	description: string;
	createdAt: string;
	paymentDue: string;
	paymentTerms: number;
	taxRate: number;
	discountPercent: number;
	notes: string | null;
	items: LineItemInput[];
	recurringId?: string;
	recurringDate?: string;
}

const canEdit = ({ invoice }: InvoiceRecord) =>
	invoice.status === "draft" || (invoice.status === "pending" && invoice.amountPaid === 0);

const checkClient = ({ invoice }: InvoiceRecord, clientId: string) => {
	if (clientId === invoice.clientId) return;
	if (invoice.status !== "draft") throw errors.clientLocked({ id: invoice.id });
	clientsService.row(clientId);
};

type Edit = Omit<InvoiceChange, "archived" | "version">;

const withDueDate = (change: Edit, { createdAt, paymentTerms }: InvoiceRow): Edit => {
	const issuedOn = change.createdAt ?? createdAt;
	const isMoved = change.paymentTerms !== undefined || issuedOn !== createdAt;
	return !isMoved || change.paymentDue !== undefined
		? change
		: { ...change, paymentDue: addDays(issuedOn, change.paymentTerms ?? paymentTerms) };
};

const edit = (record: InvoiceRecord, requested: Edit): void => {
	const { invoice } = record;
	const change = withDueDate(requested, invoice);
	const { id } = invoice;
	assertIdle(id);
	if (!canEdit(record)) throw lockedError(record);
	if (change.clientId) checkClient(record, change.clientId);

	const { items, ...columns } = change;
	const next = { ...invoice, ...columns };
	if (next.paymentDue < next.createdAt) throw errors.invalidDateRange({ field: "paymentDue" });
	const sent = items && itemRows(items);
	const rows = sent && !isSameWork(sent, record.items) ? sent : undefined;
	const isRepriced =
		rows !== undefined ||
		next.discountPercent !== invoice.discountPercent ||
		next.taxRate !== invoice.taxRate;
	invoicesRepository.update(id, {
		...columns,
		...(isRepriced && checkedTotals(rows ?? record.items, next.discountPercent, next.taxRate)),
		reminderStage: next.paymentDue === invoice.paymentDue ? invoice.reminderStage : null,
	});
	if (rows) invoicesRepository.replaceItems(id, rows);
	const saved = invoice.status === "draft" ? loadInvoice(id) : settleInvoice(id);
	eventsService.record("invoice_edited", subjectOf(saved), { amount: saved.invoice.total });
};

export const invoicesService = {
	list(filter: InvoiceFilter): Page<InvoiceSummary> {
		const context = { settings: settingsService.get(), today: today() };
		const { rows, total } = listInvoices(filter, context.today);
		return {
			data: rows.map((row) => toSummary(row, context)),
			total,
			limit: filter.limit,
			offset: filter.offset,
		};
	},

	get: invoiceDetail,

	createDraft({ items, ...fields }: DraftFields, message?: string): string {
		return inTransaction(() => {
			const id = newInvoiceId();
			const rows = itemRows(items);
			const totals = checkedTotals(rows, fields.discountPercent, fields.taxRate);
			invoicesRepository.insert({ ...fields, ...totals, id, status: "draft" }, rows);
			eventsService.record("invoice_created", subjectOf(loadInvoice(id)), {
				amount: totals.total,
				message,
			});
			return id;
		});
	},

	create({ client, clientId, markSent: isSent, ...fields }: InvoiceFields): InvoiceDetail {
		return inTransaction(() => {
			const { invoicing } = settingsService.get();
			const owner = client ? clientsService.create(client) : clientsService.row(clientId ?? "");
			const id = this.createDraft({
				...fields,
				clientId: owner.id,
				taxRate: fields.taxRate ?? (invoicing.taxRegistered ? invoicing.taxRate : 0),
				discountPercent: fields.discountPercent ?? 0,
				notes: fields.notes === undefined ? invoicing.notes || null : fields.notes,
			});
			return isSent ? markSent(id, loadInvoice(id).invoice.version) : invoiceDetail(id);
		});
	},

	update(id: string, { archived, version, ...change }: InvoiceChange): InvoiceDetail {
		return inTransaction(() => {
			const record = loadInvoice(id);
			assertVersion(record, version);
			if (Object.keys(change).length > 0) edit(record, change);
			if (archived !== undefined) this.setArchived(id, archived);
			return invoiceDetail(id);
		});
	},

	setArchived(id: string, archived: boolean): void {
		inTransaction(() => {
			if (loadInvoice(id).invoice.archived !== archived)
				invoicesRepository.update(id, { archived });
		});
	},

	hasRepeat: invoicesRepository.hasRepeat,

	duplicate(id: string): InvoiceDetail {
		return inTransaction(() => {
			const { invoice, items } = loadInvoice(id);
			const createdAt = today();
			const copyId = this.createDraft({
				clientId: invoice.clientId,
				description: invoice.description,
				createdAt,
				paymentDue: addDays(createdAt, invoice.paymentTerms),
				paymentTerms: invoice.paymentTerms,
				taxRate: invoice.taxRate,
				discountPercent: invoice.discountPercent,
				notes: invoice.notes,
				items: items.map((item) => ({ ...item, price: fromCents(item.price) })),
			});
			return invoiceDetail(copyId);
		});
	},

	delete(id: string): void {
		inTransaction(() => {
			const { invoice } = loadInvoice(id);
			assertIdle(id);
			if (invoice.status !== "draft") throw errors.invoiceNotDeletable({ id });
			invoicesRepository.delete(id);
		});
	},
};
