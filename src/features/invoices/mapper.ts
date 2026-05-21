import { addressFromColumns, addressFromPrefixed } from "@/lib/address.js";
import { deriveStatus } from "@/lib/overdue.js";
import type { InvoiceWithRelations } from "./repository.js";
import type { InvoiceStatus } from "./schemas.js";

export const toInvoiceDto = (rec: InvoiceWithRelations) => ({
	id: rec.invoice.id,
	status: deriveStatus(
		rec.invoice.status as InvoiceStatus,
		rec.invoice.paymentDue,
	),
	storedStatus: rec.invoice.status as InvoiceStatus,
	description: rec.invoice.description,
	paymentTerms: rec.invoice.paymentTerms,
	createdAt: rec.invoice.createdAt,
	paymentDue: rec.invoice.paymentDue,
	total: rec.invoice.total,
	archived: rec.invoice.archived,
	senderAddress: addressFromPrefixed(rec.invoice, "sender"),
	client: {
		id: rec.client.id,
		name: rec.client.name,
		email: rec.client.email,
		address: addressFromColumns(rec.client),
	},
	items: rec.items.map((it) => ({
		id: it.id,
		name: it.name,
		quantity: it.quantity,
		price: it.price,
		total: it.total,
		position: it.position,
	})),
});

export type InvoiceDto = ReturnType<typeof toInvoiceDto>;
