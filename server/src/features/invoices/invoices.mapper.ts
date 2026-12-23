import type {
	InvoiceDetail,
	InvoiceSummary,
	PaymentDto,
	Sender,
	Settings,
} from "@shared/contract";
import type { PaymentRow } from "@/db/schema";
import { partyOf } from "@/features/clients";
import { fromCents } from "@/utils/money";
import { deriveStatus, type InvoiceWithClient } from "./invoices.query";
import type { InvoiceRecord } from "./invoices.repository";

export interface MapperContext {
	settings: Settings;
	today: string;
}

export const senderOf = ({ business }: Settings): Sender => ({
	name: business.displayName,
	legalName: business.legalName || null,
	email: business.email || null,
	phone: business.phone || null,
	taxId: business.taxId || null,
	website: business.website || null,
	address: {
		street: business.address.street || null,
		city: business.address.city || null,
		postCode: business.address.postCode || null,
		country: business.address.country || null,
	},
});

const issuedSender = (snapshot: Sender | null, settings: Settings): Sender => {
	if (!snapshot) return senderOf(settings);
	return snapshot.name ? snapshot : { ...senderOf(settings), address: snapshot.address };
};

export const toSummary = (
	{ invoice, client }: InvoiceWithClient,
	{ settings, today }: MapperContext,
): InvoiceSummary => ({
	id: invoice.id,
	version: invoice.version,
	number: invoice.number,
	status: deriveStatus(invoice, today),
	description: invoice.description,
	createdAt: invoice.createdAt,
	paymentDue: invoice.paymentDue,
	paymentTerms: invoice.paymentTerms,
	currency: invoice.currency ?? settings.business.currency,
	taxLabel: invoice.taxLabel ?? settings.invoicing.taxLabel,
	taxRate: invoice.taxRate,
	discountPercent: invoice.discountPercent,
	subtotal: fromCents(invoice.subtotal),
	discountAmount: fromCents(invoice.discountAmount),
	deductions: fromCents(invoice.deductions),
	taxAmount: fromCents(invoice.taxAmount),
	total: fromCents(invoice.total),
	amountPaid: fromCents(invoice.amountPaid),
	amountDue: invoice.status === "void" ? 0 : fromCents(invoice.total - invoice.amountPaid),
	sentAt: invoice.sentAt,
	emailedAt: invoice.emailedAt,
	lastReminderAt: invoice.lastReminderAt,
	paidOn: invoice.paidOn,
	archived: invoice.archived,
	client: { ...(invoice.clientSnapshot ?? partyOf(client)), id: client.id },
});

const toPayment = (row: PaymentRow): PaymentDto => ({ ...row, amount: fromCents(row.amount) });

export const toDetail = (record: InvoiceRecord, context: MapperContext): InvoiceDetail => ({
	...toSummary(record, context),
	notes: record.invoice.notes,
	clientEmail: record.client.email,
	sender: issuedSender(record.invoice.senderSnapshot, context.settings),
	items: record.items.map(({ id, name, quantity, price, total }) => ({
		id,
		name,
		quantity,
		price: fromCents(price),
		total: fromCents(total),
	})),
	payments: record.payments.map(toPayment),
});
