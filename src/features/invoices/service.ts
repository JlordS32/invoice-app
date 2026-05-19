import { HttpError } from "@/middleware/error-handler.js";
import { generateClientId, generateInvoiceId } from "@/lib/id.js";
import { deriveStatus } from "@/lib/overdue.js";
import { clientsRepository } from "@/features/clients/repository.js";
import { invoicesRepository, type InvoiceWithRelations } from "./repository.js";
import type {
	InvoiceCreateInput,
	InvoiceListQuery,
	InvoiceUpdateInput,
} from "./schemas.js";

const sumItems = (items: { quantity: number; price: number }[]) =>
	Number(items.reduce((s, it) => s + it.quantity * it.price, 0).toFixed(2));

const toDto = (rec: InvoiceWithRelations) => ({
	id: rec.invoice.id,
	status: deriveStatus(rec.invoice.status, rec.invoice.paymentDue),
	storedStatus: rec.invoice.status,
	description: rec.invoice.description,
	paymentTerms: rec.invoice.paymentTerms,
	createdAt: rec.invoice.createdAt,
	paymentDue: rec.invoice.paymentDue,
	total: rec.invoice.total,
	senderAddress: {
		street: rec.invoice.senderStreet,
		city: rec.invoice.senderCity,
		postCode: rec.invoice.senderPostCode,
		country: rec.invoice.senderCountry,
	},
	client: {
		id: rec.client.id,
		name: rec.client.name,
		email: rec.client.email,
		address: {
			street: rec.client.street,
			city: rec.client.city,
			postCode: rec.client.postCode,
			country: rec.client.country,
		},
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

const resolveClientId = (input: InvoiceCreateInput): string => {
	if (input.clientId) {
		const existing = clientsRepository.byId(input.clientId);
		if (!existing)
			throw new HttpError(
				400,
				"invalid_client",
				`Client ${input.clientId} not found`,
			);
		return existing.id;
	}
	const id = generateClientId();
	clientsRepository.insert({
		id,
		name: input.client!.name,
		email: input.client?.email ?? null,
		street: input.client?.address?.street ?? null,
		city: input.client?.address?.city ?? null,
		postCode: input.client?.address?.postCode ?? null,
		country: input.client?.address?.country ?? null,
	});
	return id;
};

export const invoicesService = {
	list(q: InvoiceListQuery) {
		const { rows, total } = invoicesRepository.list(q);
		return {
			data: rows.map((r) =>
				toDto({ invoice: r.invoice, client: r.client, items: [] }),
			),
			total,
			limit: q.limit,
			offset: q.offset,
		};
	},

	getOrThrow(id: string) {
		const rec = invoicesRepository.byId(id);
		if (!rec)
			throw new HttpError(
				404,
				"invoice_not_found",
				`Invoice ${id} not found`,
			);
		return toDto(rec);
	},

	create(input: InvoiceCreateInput) {
		const clientId = resolveClientId(input);
		const id = generateInvoiceId();
		const total = sumItems(input.items);
		const items = input.items.map((it, position) => ({
			name: it.name,
			quantity: it.quantity,
			price: it.price,
			total: Number((it.quantity * it.price).toFixed(2)),
			position,
		}));
		const rec = invoicesRepository.insertWithItems(
			{
				id,
				clientId,
				description: input.description,
				status: input.status,
				paymentTerms: input.paymentTerms,
				createdAt: input.createdAt,
				paymentDue: input.paymentDue,
				senderStreet: input.senderAddress?.street ?? null,
				senderCity: input.senderAddress?.city ?? null,
				senderPostCode: input.senderAddress?.postCode ?? null,
				senderCountry: input.senderAddress?.country ?? null,
				total,
			},
			items,
		);
		return toDto(rec);
	},

	update(id: string, patch: InvoiceUpdateInput) {
		const current = invoicesRepository.byId(id);
		if (!current)
			throw new HttpError(
				404,
				"invoice_not_found",
				`Invoice ${id} not found`,
			);
		const nextCreated = patch.createdAt ?? current.invoice.createdAt;
		const nextDue = patch.paymentDue ?? current.invoice.paymentDue;
		if (nextDue < nextCreated)
			throw new HttpError(
				400,
				"invalid_date_range",
				"paymentDue must be on or after createdAt",
				{ createdAt: nextCreated, paymentDue: nextDue },
			);
		const updates: Record<string, unknown> = {};
		if (patch.description !== undefined)
			updates.description = patch.description;
		if (patch.status !== undefined) updates.status = patch.status;
		if (patch.paymentTerms !== undefined)
			updates.paymentTerms = patch.paymentTerms;
		if (patch.createdAt !== undefined) updates.createdAt = patch.createdAt;
		if (patch.paymentDue !== undefined)
			updates.paymentDue = patch.paymentDue;
		if (patch.senderAddress) {
			updates.senderStreet = patch.senderAddress.street ?? null;
			updates.senderCity = patch.senderAddress.city ?? null;
			updates.senderPostCode = patch.senderAddress.postCode ?? null;
			updates.senderCountry = patch.senderAddress.country ?? null;
		}
		if (patch.items) {
			const items = patch.items.map((it, position) => ({
				name: it.name,
				quantity: it.quantity,
				price: it.price,
				total: Number((it.quantity * it.price).toFixed(2)),
				position,
			}));
			invoicesRepository.replaceItems(id, items);
			updates.total = sumItems(patch.items);
		}
		invoicesRepository.update(id, updates);
		return this.getOrThrow(id);
	},

	markPaid(id: string) {
		const current = invoicesRepository.byId(id);
		if (!current)
			throw new HttpError(
				404,
				"invoice_not_found",
				`Invoice ${id} not found`,
			);
		if (current.invoice.status === "paid")
			throw new HttpError(
				409,
				"invoice_already_paid",
				`Invoice ${id} is already marked paid`,
			);
		if (current.invoice.status === "draft")
			throw new HttpError(
				409,
				"invoice_not_payable",
				`Invoice ${id} is a draft - send/finalize it before marking paid`,
				{ storedStatus: current.invoice.status },
			);
		invoicesRepository.update(id, { status: "paid" });
		return this.getOrThrow(id);
	},

	delete(id: string) {
		const ok = invoicesRepository.delete(id);
		if (!ok)
			throw new HttpError(
				404,
				"invoice_not_found",
				`Invoice ${id} not found`,
			);
	},
};
